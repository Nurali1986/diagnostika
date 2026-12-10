import express from 'express';
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  hashPassword, checkPassword, passwordProblem, newToken, tokenHash, SESSION_DAYS, readCookie, sessionCookie,
  loginBlocked, loginFailed, loginOk, ROLES, MEMBER_ROLES, HELPER_PERMS, isFull, seesAll, canCreateBiz, accessOf, TIERS,
} from './auth.js';

const PORT = process.env.PORT || 3001;
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://diagnostika:diagnostika@localhost:5432/diagnostika',
});

/* ---------- Baza sxemasi: migrations/*.sql (har ishga tushishda, idempotent) ---------- */
const MIG_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
async function migrate() {
  const files = fs.readdirSync(MIG_DIR).filter(f => f.endsWith('.sql')).sort();
  for (const f of files) await pool.query(fs.readFileSync(path.join(MIG_DIR, f), 'utf8'));
}

async function initDb() {
  for (let i = 1; ; i++) {
    try {
      await migrate();
      return;
    } catch (e) {
      if (i >= 30) throw e;
      console.log(`Baza hali tayyor emas (${e.code || e.message}), qayta urinish ${i}/30...`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

/* ---------- Yordamchi funksiyalar ---------- */
const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '10mb' }));

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const str = (v, max = 200) => { const s = typeof v === 'string' ? v.trim() : ''; return s && s.length <= max ? s : null; };
const cleanName = v => str(v, 200);
const fail = (res, code, error) => res.status(code).json({ error });

async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const out = await fn(c);
    await c.query('COMMIT');
    return out;
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}

const pubUser = u => ({ id: u.id, login: u.login, name: u.name, role: u.role, dirs: u.dirs || [], perms: u.perms || [], active: u.active, mustChange: u.must_change });

/* ---------- Sessiya ---------- */
app.use(wrap(async (req, res, next) => {
  const t = readCookie(req, 'sid');
  if (t) {
    const { rows } = await pool.query(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > now() AND u.active`, [tokenHash(t)]);
    if (rows[0]) req.user = rows[0];
  }
  next();
}));

const auth = (req, res, next) => (req.user ? next() : fail(res, 401, 'Tizimga kiring'));
// Parolini almashtirmagan foydalanuvchi boshqa hech narsa qila olmaydi
const ready = (req, res, next) => (!req.user ? fail(res, 401, 'Tizimga kiring') : req.user.must_change ? fail(res, 403, 'Avval parolni almashtiring') : next());
const only = (...roles) => (req, res, next) => (!req.user ? fail(res, 401, 'Tizimga kiring') : req.user.must_change ? fail(res, 403, 'Avval parolni almashtiring') : roles.includes(req.user.role) ? next() : fail(res, 403, 'Bu amal uchun huquq yo‘q'));

async function startSession(req, res, userId) {
  const token = newToken();
  await pool.query(`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '${SESSION_DAYS} days')`, [tokenHash(token), userId]);
  res.setHeader('Set-Cookie', sessionCookie(req, token));
}

app.get('/api/health', wrap(async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
}));

/* ---------- Kirish ---------- */
app.get('/api/auth/me', wrap(async (req, res) => {
  if (req.user) return res.json({ user: pubUser(req.user), canCreate: canCreateBiz(req.user) });
  const { rows } = await pool.query('SELECT count(*)::int AS n FROM users');
  res.json({ user: null, setup: rows[0].n === 0 }); // setup: hali birorta foydalanuvchi yo'q — birinchi admin yaratiladi
}));

// Birinchi admin: faqat foydalanuvchilar jadvali bo'sh bo'lganda ishlaydi
app.post('/api/auth/setup', wrap(async (req, res) => {
  const login = str(req.body?.login, 60), name = str(req.body?.name, 120), pw = req.body?.password;
  if (!login || !/^[a-zA-Z0-9._-]{3,60}$/.test(login)) return fail(res, 400, 'Login 3–60 belgi: lotin harflari, raqam, nuqta, chiziqcha');
  if (!name) return fail(res, 400, 'Ism-familiyani kiriting');
  const pp = passwordProblem(pw);
  if (pp) return fail(res, 400, pp);
  const user = await tx(async c => {
    await c.query('LOCK TABLE users IN EXCLUSIVE MODE');
    const { rows } = await c.query('SELECT count(*)::int AS n FROM users');
    if (rows[0].n > 0) return null;
    const r = await c.query(`INSERT INTO users (login, name, pass_hash, role) VALUES ($1,$2,$3,'admin') RETURNING *`, [login, name, hashPassword(pw)]);
    return r.rows[0];
  });
  if (!user) return fail(res, 409, 'Platforma allaqachon sozlangan. Login orqali kiring.');
  await startSession(req, res, user.id);
  res.status(201).json({ user: pubUser(user), canCreate: true });
}));

// Biznes egasi o'zi ro'yxatdan o'tadi: telefon raqami login bo'ladi, birinchi biznesi «Ekspress» (bepul) tarifda yaratiladi
const normPhone = v => { const d = String(v || '').replace(/\D/g, ''); return d.length === 9 ? '998' + d : d; };
app.post('/api/auth/register', wrap(async (req, res) => {
  const b = req.body || {};
  const name = str(b.name, 120), biz = cleanName(b.business), phone = normPhone(b.phone);
  const key = `reg|${req.ip}`;
  if (loginBlocked(key)) return fail(res, 429, 'Juda ko‘p urinish. Birozdan keyin qayta urinib ko‘ring.');
  if (!name) return fail(res, 400, 'Ismingizni kiriting');
  if (!/^998\d{9}$/.test(phone)) return fail(res, 400, 'Telefon raqamini to‘liq kiriting, masalan: +998 90 123 45 67');
  if (!biz) return fail(res, 400, 'Biznesingiz nomini kiriting');
  const pp = passwordProblem(b.password);
  if (pp) return fail(res, 400, pp);
  loginFailed(key); // har bir ro'yxatdan o'tish urinishi hisoblanadi (bir IP dan ko'p hisob ochishga to'siq)
  const user = await tx(async c => {
    const ex = await c.query('SELECT 1 FROM users WHERE lower(login) = $1', [phone]);
    if (ex.rows[0]) return null;
    const u = (await c.query(`INSERT INTO users (login, name, pass_hash, role, phone) VALUES ($1,$2,$3,'ega',$1) RETURNING *`, [phone, name, hashPassword(b.password)])).rows[0];
    const d = (await c.query(`INSERT INTO diagnostics (name, created_by, tier) VALUES ($1,$2,'free') RETURNING id`, [biz, u.id])).rows[0];
    await c.query(`INSERT INTO members (diag_id, user_id, role) VALUES ($1,$2,'egasi')`, [d.id, u.id]);
    return { ...u, firstDiag: d.id };
  });
  if (!user) return fail(res, 409, 'Bu telefon raqami bilan hisob allaqachon bor. «Kirish» orqali kiring.');
  await startSession(req, res, user.id);
  res.status(201).json({ user: pubUser(user), canCreate: true, firstDiag: user.firstDiag });
}));

app.post('/api/auth/login', wrap(async (req, res) => {
  let login = str(req.body?.login, 60) || '';
  if (/^[+\d\s()-]{9,}$/.test(login)) login = normPhone(login); // telefon raqami: +998 90 123-45-67 → 998901234567
  const pw = typeof req.body?.password === 'string' ? req.body.password : '';
  const key = `${req.ip}|${login.toLowerCase()}`;
  if (loginBlocked(key)) return fail(res, 429, 'Juda ko‘p urinish. 10 daqiqadan keyin qayta urinib ko‘ring.');
  const { rows } = await pool.query('SELECT * FROM users WHERE lower(login) = lower($1)', [login]);
  const u = rows[0];
  if (!u || !u.active || !checkPassword(pw, u.pass_hash)) {
    loginFailed(key);
    return fail(res, 401, 'Login yoki parol noto‘g‘ri');
  }
  loginOk(key);
  await startSession(req, res, u.id);
  res.json({ user: pubUser(u), canCreate: canCreateBiz(u) });
}));

app.post('/api/auth/logout', wrap(async (req, res) => {
  const t = readCookie(req, 'sid');
  if (t) await pool.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash(t)]);
  res.setHeader('Set-Cookie', sessionCookie(req, null));
  res.status(204).end();
}));

app.post('/api/auth/password', auth, wrap(async (req, res) => {
  const { current, password } = req.body || {};
  if (!checkPassword(typeof current === 'string' ? current : '', req.user.pass_hash)) return fail(res, 400, 'Joriy parol noto‘g‘ri');
  const pp = passwordProblem(password);
  if (pp) return fail(res, 400, pp);
  if (password === current) return fail(res, 400, 'Yangi parol eskisidan farq qilishi kerak');
  await pool.query('UPDATE users SET pass_hash = $1, must_change = false WHERE id = $2', [hashPassword(password), req.user.id]);
  // Boshqa qurilmalardagi sessiyalar yopiladi
  await pool.query('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [req.user.id, tokenHash(readCookie(req, 'sid'))]);
  res.json({ ok: true });
}));

/* ---------- Foydalanuvchilar (admin va rahbar) ---------- */
const cleanList = (v, allowed) => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && (!allowed || allowed.includes(x))))] : []);

// Jamoaga tayinlash uchun qisqa ro'yxat
app.get('/api/users/brief', ready, wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, role FROM users WHERE active ORDER BY name');
  res.json(rows);
}));

app.get('/api/users', only('admin', 'rahbar'), wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users ORDER BY created_at');
  res.json(rows.map(pubUser));
}));

app.post('/api/users', only('admin', 'rahbar'), wrap(async (req, res) => {
  const b = req.body || {};
  const login = str(b.login, 60), name = str(b.name, 120);
  if (!login || !/^[a-zA-Z0-9._-]{3,60}$/.test(login)) return fail(res, 400, 'Login 3–60 belgi: lotin harflari, raqam, nuqta, chiziqcha');
  if (!name) return fail(res, 400, 'Ism-familiyani kiriting');
  if (!ROLES.includes(b.role)) return fail(res, 400, 'Rol noto‘g‘ri');
  if (b.role === 'admin' && req.user.role !== 'admin') return fail(res, 403, 'Adminni faqat admin yaratadi');
  const pp = passwordProblem(b.password);
  if (pp) return fail(res, 400, pp);
  const { rows } = await pool.query(
    `INSERT INTO users (login, name, pass_hash, role, dirs, perms, must_change) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,true) RETURNING *`,
    [login, name, hashPassword(b.password), b.role, JSON.stringify(cleanList(b.dirs)), JSON.stringify(cleanList(b.perms, HELPER_PERMS))]);
  res.status(201).json(pubUser(rows[0]));
}));

app.patch('/api/users/:uid', only('admin', 'rahbar'), wrap(async (req, res) => {
  if (!UUID.test(req.params.uid)) return fail(res, 404, 'Foydalanuvchi topilmadi');
  const b = req.body || {};
  const { rows: cur } = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.uid]);
  const u = cur[0];
  if (!u) return fail(res, 404, 'Foydalanuvchi topilmadi');
  if ((u.role === 'admin' || b.role === 'admin') && req.user.role !== 'admin') return fail(res, 403, 'Admin hisobini faqat admin o‘zgartiradi');
  const sets = [], vals = [];
  const set = (col, v, cast = '') => { vals.push(v); sets.push(`${col} = $${vals.length}${cast}`); };
  if ('name' in b) { const n = str(b.name, 120); if (!n) return fail(res, 400, 'Ism-familiyani kiriting'); set('name', n); }
  if ('role' in b) {
    if (!ROLES.includes(b.role)) return fail(res, 400, 'Rol noto‘g‘ri');
    if (u.id === req.user.id && b.role !== u.role) return fail(res, 400, 'O‘z rolingizni o‘zgartira olmaysiz');
    set('role', b.role);
  }
  if ('dirs' in b) set('dirs', JSON.stringify(cleanList(b.dirs)), '::jsonb');
  if ('perms' in b) set('perms', JSON.stringify(cleanList(b.perms, HELPER_PERMS)), '::jsonb');
  if ('active' in b) {
    if (u.id === req.user.id && !b.active) return fail(res, 400, 'O‘z hisobingizni bloklay olmaysiz');
    set('active', !!b.active);
  }
  if ('password' in b) { // parolni tiklash: foydalanuvchi keyingi kirishda o'zi almashtiradi
    const pp = passwordProblem(b.password);
    if (pp) return fail(res, 400, pp);
    set('pass_hash', hashPassword(b.password)); set('must_change', u.id !== req.user.id);
  }
  if (!sets.length) return fail(res, 400, 'Yangilanadigan maydon yo‘q');
  vals.push(u.id);
  const { rows } = await pool.query(`UPDATE users SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals);
  if ('password' in b || b.active === false) await pool.query('DELETE FROM sessions WHERE user_id = $1 AND user_id <> $2', [u.id, req.user.id]);
  res.json(pubUser(rows[0]));
}));

/* ---------- Yo'nalishlar ---------- */
app.get('/api/directions', ready, wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT key, name FROM directions ORDER BY sort, name');
  res.json(rows);
}));
app.post('/api/directions', only('admin', 'rahbar'), wrap(async (req, res) => {
  const name = str(req.body?.name, 60);
  if (!name) return fail(res, 400, 'Yo‘nalish nomini kiriting');
  const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'y' + Date.now();
  await pool.query(`INSERT INTO directions (key, name, sort) VALUES ($1, $2, (SELECT coalesce(max(sort), 0) + 1 FROM directions))
    ON CONFLICT (key) DO UPDATE SET name = $2`, [key, name]);
  res.status(201).json({ key, name });
}));

/* ---------- Bizneslar (diagnostikalar) ---------- */
const JSON_COLS = ['cjm', 'ejm', 'funnel', 'sim', 'ssp', 'pm', 'fin', 'mkt'];

app.param('id', (req, res, next, id) => {
  if (!UUID.test(id)) return fail(res, 404, 'Biznes topilmadi');
  next();
});

// Biznesni va joriy foydalanuvchining undagi huquqlarini yuklaydi
const withDiag = (need, cols = 'id, name') => wrap(async (req, res, next) => {
  if (!req.user) return fail(res, 401, 'Tizimga kiring');
  if (req.user.must_change) return fail(res, 403, 'Avval parolni almashtiring');
  const { rows } = await pool.query(`SELECT ${cols} FROM diagnostics WHERE id = $1`, [req.params.id]);
  if (!rows[0]) return fail(res, 404, 'Biznes topilmadi');
  const m = await pool.query('SELECT role, blocks FROM members WHERE diag_id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  const acc = accessOf(req.user, m.rows[0] || null);
  if (!acc.view) return fail(res, 404, 'Biznes topilmadi');
  if (need && !acc[need]) return fail(res, 403, 'Bu amal uchun huquq yo‘q');
  req.diag = rows[0]; req.acc = acc;
  next();
});

const membersOf = async id => (await pool.query(
  `SELECT m.user_id AS id, u.name, u.role AS user_role, m.role, m.blocks FROM members m JOIN users u ON u.id = m.user_id
   WHERE m.diag_id = $1 ORDER BY CASE m.role WHEN 'pm' THEN 0 WHEN 'pm_yordamchi' THEN 1 ELSE 2 END, u.name`, [id])).rows;

// Ro'yxat (og'ir JSON maydonlarsiz). Hammasini ko'ra olmaydiganlar — faqat o'zi biriktirilganlarini.
app.get('/api/diagnostics', ready, wrap(async (req, res) => {
  const all = seesAll(req.user);
  const { rows } = await pool.query(`
    SELECT d.id, d.name, d.created_at, d.updated_at, d.contract, d.share_token IS NOT NULL AS shared, d.tier, d.tier_request,
           (SELECT json_build_object('name', u.name, 'phone', u.phone) FROM members m JOIN users u ON u.id = m.user_id WHERE m.diag_id = d.id AND m.role = 'egasi' LIMIT 1) AS owner,
           (SELECT count(*) FROM jsonb_object_keys(CASE WHEN jsonb_typeof(d.cjm->'ans')='object' THEN d.cjm->'ans' ELSE '{}'::jsonb END))::int AS cjm_answered,
           (SELECT count(*) FROM jsonb_object_keys(CASE WHEN jsonb_typeof(d.ejm->'ans')='object' THEN d.ejm->'ans' ELSE '{}'::jsonb END))::int AS ejm_answered,
           coalesce(nullif(d.cjm->>'ind',''),'universal') AS ind,
           (SELECT coalesce(sum(amount), 0) FROM payouts p WHERE p.diag_id = d.id)::float AS distributed,
           (SELECT coalesce(sum(amount), 0) FROM payouts p WHERE p.diag_id = d.id AND p.paid)::float AS paid,
           (SELECT coalesce(json_agg(json_build_object('id', u.id, 'name', u.name, 'role', m.role) ORDER BY m.role, u.name), '[]')
              FROM members m JOIN users u ON u.id = m.user_id WHERE m.diag_id = d.id) AS team,
           (SELECT data FROM snapshots s WHERE s.diag_id = d.id ORDER BY day DESC LIMIT 1) AS score,
           (SELECT json_build_object('total', count(*), 'done', count(*) FILTER (WHERE status = 'Tayyor'),
              'late', count(*) FILTER (WHERE status <> 'Tayyor' AND end_day < current_date),
              'next', to_char(min(end_day) FILTER (WHERE status <> 'Tayyor' AND end_day >= current_date), 'YYYY-MM-DD')) FROM tasks t WHERE t.diag_id = d.id) AS tasks,
           me.role AS my_role, me.blocks AS my_blocks
    FROM diagnostics d LEFT JOIN members me ON me.diag_id = d.id AND me.user_id = $1
    WHERE $2 OR me.user_id IS NOT NULL
    ORDER BY d.updated_at DESC`, [req.user.id, all]);
  res.json(rows.map(r => {
    const acc = accessOf(req.user, r.my_role ? { role: r.my_role, blocks: r.my_blocks } : null);
    const out = { id: r.id, name: r.name, created_at: r.created_at, updated_at: r.updated_at, cjm_answered: r.cjm_answered, ejm_answered: r.ejm_answered,
      ind: r.ind, team: r.team, score: r.score, tasks: r.tasks, shared: r.shared, access: acc, tier: r.tier, tier_request: r.tier_request, owner: seesAll(req.user) ? r.owner : undefined };
    if (acc.money) Object.assign(out, { contract: r.contract, distributed: r.distributed, paid: r.paid });
    return out;
  }));
}));

app.post('/api/diagnostics', ready, wrap(async (req, res) => {
  if (!canCreateBiz(req.user)) return fail(res, 403, 'Biznes qo‘shish huquqi yo‘q');
  const name = cleanName(req.body?.name);
  if (!name) return fail(res, 400, 'Biznes nomini kiriting (200 belgigacha)');
  const owner = req.user.role === 'ega';
  const row = await tx(async c => {
    const d = (await c.query('INSERT INTO diagnostics (name, created_by, tier) VALUES ($1, $2, $3) RETURNING id, name', [name, req.user.id, owner ? 'free' : null])).rows[0];
    if (owner) await c.query(`INSERT INTO members (diag_id, user_id, role) VALUES ($1,$2,'egasi')`, [d.id, req.user.id]);
    return d;
  });
  res.status(201).json(row);
}));

app.get('/api/diagnostics/:id', withDiag('view', '*'), wrap(async (req, res) => {
  const d = { ...req.diag, access: req.acc, members: await membersOf(req.params.id) };
  delete d.created_by;
  if (!req.acc.money) { delete d.prices; delete d.contract; }
  if (!req.acc.share) delete d.share_token;
  res.json(d);
}));

/* Qisman yangilash — faqat o'zgargan qismlar yuboriladi, shunda bir vaqtda ishlayotganlar bir-birining ishini o'chirmaydi:
   { name?, set?: {ustun: {kalit: qiymat}}, unset?: {ustun: [kalit]}, ans?: {cjm|ejm: {savolId: javob | null}}, prices?, contract? } */
app.patch('/api/diagnostics/:id', withDiag('edit'), wrap(async (req, res) => {
  const body = req.body || {}, acc = req.acc;
  const limited = !!acc.blocks; // faqat o'z bloklariga javob yoza oladi
  let name = null;
  if ('name' in body && !limited) {
    name = cleanName(body.name);
    if (!name) return fail(res, 400, 'Nom bo‘sh bo‘lmasligi kerak');
  }
  for (const k of ['set', 'unset', 'ans']) if (k in body && !isObj(body[k])) return fail(res, 400, `${k} obyekt bo‘lishi kerak`);
  for (const k of ['prices', 'contract']) if (k in body && !isObj(body[k])) return fail(res, 400, `${k} obyekt bo‘lishi kerak`);

  const out = await tx(async c => {
    const { rows } = await c.query('SELECT cjm, ejm, funnel, sim, ssp, pm, fin, mkt, prices, contract FROM diagnostics WHERE id = $1 FOR UPDATE', [req.params.id]);
    const row = rows[0];
    if (!row) return null;
    const next = {}; let answers = 0; const what = new Set();
    const col = k => (next[k] ||= { ...(row[k] || {}) });

    if (!limited) {
      for (const k of JSON_COLS) {
        const s = body.set?.[k], u = body.unset?.[k];
        if (isObj(s)) for (const key in s) { if ((k === 'cjm' || k === 'ejm') && key === 'ans') continue; col(k)[key] = s[key]; what.add(k); }
        if (Array.isArray(u)) for (const key of u) { if (key !== 'ans') { delete col(k)[key]; what.add(k); } }
      }
      if (acc.moneyEdit) {
        if (isObj(body.prices)) { next.prices = body.prices; what.add('narxlar'); }
        if (isObj(body.contract)) { next.contract = body.contract; what.add('shartnoma'); }
      }
    }
    for (const kind of ['cjm', 'ejm']) {
      const a = body.ans?.[kind];
      if (!isObj(a)) continue;
      const allowed = limited ? new Set(acc.blocks[kind] || []) : null;
      const ans = { ...(isObj(col(kind).ans) ? col(kind).ans : {}) };
      for (const qid in a) {
        if (allowed && !allowed.has(qid.split('-')[0])) continue;
        if (a[qid] === null) delete ans[qid]; else if (isObj(a[qid])) ans[qid] = a[qid]; else continue;
        answers++;
      }
      col(kind).ans = ans;
    }

    const sets = [], vals = [];
    if (name) { vals.push(name); sets.push(`name = $${vals.length}`); what.add('nom'); }
    for (const k in next) { vals.push(JSON.stringify(next[k])); sets.push(`${k} = $${vals.length}::jsonb`); }
    if (!sets.length) return { id: req.params.id, unchanged: true };
    vals.push(req.params.id);
    const r = await c.query(`UPDATE diagnostics SET ${sets.join(', ')}, updated_at = now() WHERE id = $${vals.length} RETURNING id, name, updated_at`, vals);

    // Tarix: shu foydalanuvchining oxirgi 10 daqiqadagi yozuvi bo'lsa — o'shanga qo'shamiz
    const w = [...what].filter(x => x !== 'sim').join(', ');
    if (answers || w) {
      const h = await c.query(`SELECT id, what FROM history WHERE diag_id = $1 AND user_id = $2 AND at > now() - interval '10 minutes' ORDER BY at DESC LIMIT 1`, [req.params.id, req.user.id]);
      if (h.rows[0]) {
        const merged = [...new Set([...h.rows[0].what.split(', ').filter(Boolean), ...w.split(', ').filter(Boolean)])].join(', ');
        await c.query('UPDATE history SET answers = answers + $1, what = $2, at = now() WHERE id = $3', [answers, merged, h.rows[0].id]);
      } else await c.query('INSERT INTO history (diag_id, user_id, answers, what) VALUES ($1,$2,$3,$4)', [req.params.id, req.user.id, answers, w]);
    }
    return r.rows[0];
  });
  if (!out) return fail(res, 404, 'Biznes topilmadi');
  res.json(out);
}));

app.delete('/api/diagnostics/:id', withDiag('del'), wrap(async (req, res) => {
  await pool.query('DELETE FROM diagnostics WHERE id = $1', [req.params.id]);
  res.status(204).end();
}));

/* ---------- Tarif ---------- */
// Tarifni rahbar/admin o'zgartiradi (to'lov qabul qilingach). null — tarifsiz (barcha savollar).
app.put('/api/diagnostics/:id/tier', only('admin', 'rahbar'), wrap(async (req, res) => {
  const t = req.body?.tier;
  if (t !== null && !TIERS.includes(t)) return fail(res, 400, 'Tarif noto‘g‘ri');
  const { rowCount } = await pool.query('UPDATE diagnostics SET tier = $1, tier_request = NULL WHERE id = $2', [t, req.params.id]);
  if (!rowCount) return fail(res, 404, 'Biznes topilmadi');
  res.json({ tier: t });
}));
// Biznes egasi yuqori tarifga so'rov yuboradi — rahbar bosh sahifada ko'radi va bog'lanadi
app.post('/api/diagnostics/:id/tier-request', withDiag('edit'), wrap(async (req, res) => {
  const t = req.body?.tier;
  if (!TIERS.includes(t) || t === 'free') return fail(res, 400, 'Tarif noto‘g‘ri');
  const reqObj = { tier: t, at: new Date().toISOString(), user_id: req.user.id, name: req.user.name, phone: req.user.phone || req.user.login };
  await pool.query('UPDATE diagnostics SET tier_request = $1::jsonb WHERE id = $2', [JSON.stringify(reqObj), req.params.id]);
  res.json({ tier_request: reqObj });
}));

/* ---------- So'rovlar: konsultatsiya va tarif (ism, telefon, manzil) ---------- */
app.post('/api/diagnostics/:id/requests', withDiag('edit'), wrap(async (req, res) => {
  const b = req.body || {};
  const kind = b.kind === 'tier' ? 'tier' : b.kind === 'consult' ? 'consult' : null;
  if (!kind) return fail(res, 400, 'So‘rov turi noto‘g‘ri');
  const tier = kind === 'tier' ? b.tier : null;
  if (kind === 'tier' && (!TIERS.includes(tier) || tier === 'free')) return fail(res, 400, 'Tarif noto‘g‘ri');
  const name = str(b.name, 120) || '', phone = normPhone(b.phone), address = str(b.address, 300) || '', note = str(b.note, 1000) || '';
  if (name.length < 3) return fail(res, 400, 'Ism va familiyani kiriting');
  if (!/^998\d{9}$/.test(phone)) return fail(res, 400, 'Telefon raqamini to‘liq kiriting, masalan: +998 90 123 45 67');
  if (address.length < 3) return fail(res, 400, 'Manzilni kiriting');
  const r = (await pool.query(`INSERT INTO requests (diag_id, user_id, kind, tier, from_tier, name, phone, address, note)
    VALUES ($1,$2,$3,$4,(SELECT tier FROM diagnostics WHERE id = $1),$5,$6,$7,$8) RETURNING *`,
    [req.params.id, req.user.id, kind, tier, name, phone, address, note])).rows[0];
  if (kind === 'tier') {
    const reqObj = { tier, at: r.created_at, user_id: req.user.id, name, phone, address };
    await pool.query('UPDATE diagnostics SET tier_request = $1::jsonb WHERE id = $2', [JSON.stringify(reqObj), req.params.id]);
  }
  res.json(r);
}));
// Bosh sahifadagi «Konsultatsiyaga yozilish» formasi — kirishsiz. Bitta IP dan 10 daqiqada ko'pi bilan 5 ta ariza.
const landingHits = new Map();
app.post('/api/public/consult', wrap(async (req, res) => {
  const now = Date.now(), ip = req.ip || '';
  const hits = (landingHits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (hits.length >= 5) return fail(res, 429, 'Juda ko‘p urinish. Birozdan keyin qayta yuboring yoki qo‘ng‘iroq qiling.');
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // bot tuzog'i (yashirin maydon)
  const name = str(b.name, 120) || '', phone = normPhone(b.phone), address = str(b.address, 300) || '',
    business = str(b.business, 200) || '', revenue = str(b.revenue, 60) || '', note = str(b.note, 1000) || '';
  if (name.length < 2) return fail(res, 400, 'Ismingizni kiriting');
  if (!/^998\d{9}$/.test(phone)) return fail(res, 400, 'Telefon raqamini to‘liq kiriting, masalan: +998 90 123 45 67');
  hits.push(now); landingHits.set(ip, hits);
  if (landingHits.size > 5000) landingHits.clear();
  await pool.query(`INSERT INTO requests (kind, name, phone, address, note, business, revenue, source) VALUES ('consult',$1,$2,$3,$4,$5,$6,'landing')`,
    [name, phone, address, note, business, revenue]);
  res.json({ ok: true });
}));
app.get('/api/requests', only('admin', 'rahbar'), wrap(async (req, res) => {
  const { rows } = await pool.query(`SELECT r.*, d.name AS diag_name, d.tier AS cur_tier FROM requests r LEFT JOIN diagnostics d ON d.id = r.diag_id ORDER BY r.status = 'done', r.created_at DESC LIMIT 500`);
  res.json(rows);
}));
app.patch('/api/requests/:rid', only('admin', 'rahbar'), wrap(async (req, res) => {
  const st = req.body?.status === 'done' ? 'done' : 'new';
  const { rows } = await pool.query('UPDATE requests SET status = $1 WHERE id = $2 RETURNING *', [st, req.params.rid]);
  if (!rows.length) return fail(res, 404, 'So‘rov topilmadi');
  res.json(rows[0]);
}));

/* ---------- Jamoa ---------- */
const RANK = { all: 3, sub: 2, shogird: 1 };
const mayAssign = (acc, role) => (role === 'pm' ? RANK[acc.team] >= 3 : role === 'pm_yordamchi' ? RANK[acc.team] >= 2 : RANK[acc.team] >= 1);

function cleanBlocks(v) {
  if (v === null || v === undefined) return null;
  if (!isObj(v)) return null;
  const ok = a => (Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' && /^[A-Z0-9]{1,8}$/.test(x)))] : []);
  return { cjm: ok(v.cjm), ejm: ok(v.ejm) };
}

app.get('/api/diagnostics/:id/team', withDiag('view'), wrap(async (req, res) => {
  const history = (await pool.query(
    `SELECT h.at, h.answers, h.what, u.name FROM history h LEFT JOIN users u ON u.id = h.user_id WHERE h.diag_id = $1 ORDER BY h.at DESC LIMIT 40`, [req.params.id])).rows;
  res.json({ members: await membersOf(req.params.id), history });
}));

app.put('/api/diagnostics/:id/members/:uid', withDiag('team'), wrap(async (req, res) => {
  if (!UUID.test(req.params.uid)) return fail(res, 404, 'Foydalanuvchi topilmadi');
  const role = req.body?.role;
  if (!MEMBER_ROLES.includes(role)) return fail(res, 400, 'Rol noto‘g‘ri');
  const { rows: cur } = await pool.query('SELECT role FROM members WHERE diag_id = $1 AND user_id = $2', [req.params.id, req.params.uid]);
  if (!mayAssign(req.acc, role) || (cur[0] && !mayAssign(req.acc, cur[0].role))) return fail(res, 403, 'Bu rolni tayinlash huquqi yo‘q');
  const { rows: u } = await pool.query('SELECT id FROM users WHERE id = $1 AND active', [req.params.uid]);
  if (!u[0]) return fail(res, 404, 'Foydalanuvchi topilmadi');
  const blocks = role === 'shogird' ? cleanBlocks(req.body?.blocks) : null;
  await tx(async c => {
    // Biznesda bitta Project manager bo'ladi: yangisi tayinlansa, eskisi almashadi
    if (role === 'pm') await c.query(`DELETE FROM members WHERE diag_id = $1 AND role = 'pm' AND user_id <> $2`, [req.params.id, req.params.uid]);
    await c.query(`INSERT INTO members (diag_id, user_id, role, blocks) VALUES ($1,$2,$3,$4::jsonb)
      ON CONFLICT (diag_id, user_id) DO UPDATE SET role = $3, blocks = $4::jsonb`, [req.params.id, req.params.uid, role, blocks ? JSON.stringify(blocks) : null]);
    await c.query('INSERT INTO history (diag_id, user_id, what) VALUES ($1,$2,$3)', [req.params.id, req.user.id, 'jamoa']);
  });
  res.json({ members: await membersOf(req.params.id) });
}));

app.delete('/api/diagnostics/:id/members/:uid', withDiag('team'), wrap(async (req, res) => {
  if (!UUID.test(req.params.uid)) return fail(res, 404, 'Foydalanuvchi topilmadi');
  const { rows: cur } = await pool.query('SELECT role FROM members WHERE diag_id = $1 AND user_id = $2', [req.params.id, req.params.uid]);
  if (!cur[0]) return fail(res, 404, 'Jamoa a’zosi topilmadi');
  if (!mayAssign(req.acc, cur[0].role)) return fail(res, 403, 'Bu a’zoni olib tashlash huquqi yo‘q');
  await pool.query('DELETE FROM members WHERE diag_id = $1 AND user_id = $2', [req.params.id, req.params.uid]);
  res.json({ members: await membersOf(req.params.id) });
}));

/* ---------- Pul taqsimoti ---------- */
// Yo'nalishga biriktirilgan yordamchi faqat o'z yo'nalishidagi qatorlarni ko'radi
const dirFilter = u => (u.role === 'yordamchi' && Array.isArray(u.dirs) && u.dirs.length ? u.dirs : null);

app.get('/api/diagnostics/:id/payouts', withDiag('view'), wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT p.id, p.user_id, u.name, p.dir, p.work, p.amount::float AS amount, p.paid FROM payouts p JOIN users u ON u.id = p.user_id
     WHERE p.diag_id = $1 ORDER BY p.created_at`, [req.params.id]);
  const dirs = dirFilter(req.user);
  // Pulni ko'rish huquqi yo'q xodim faqat o'ziga ajratilganini ko'radi
  res.json(req.acc.money ? (dirs ? rows.filter(r => dirs.includes(r.dir)) : rows) : rows.filter(r => r.user_id === req.user.id));
}));

function payoutFields(b, partial) {
  const f = {};
  if (!partial || 'user_id' in b) { if (!UUID.test(b.user_id || '')) return { error: 'Xodimni tanlang' }; f.user_id = b.user_id; }
  if (!partial || 'amount' in b) { const a = Number(b.amount); if (!Number.isFinite(a) || a < 0 || a > 1e13) return { error: 'Summa noto‘g‘ri' }; f.amount = a; }
  if ('dir' in b) f.dir = typeof b.dir === 'string' ? b.dir.slice(0, 60) : '';
  if ('work' in b) f.work = typeof b.work === 'string' ? b.work.slice(0, 300) : '';
  if ('paid' in b) f.paid = !!b.paid;
  return { f };
}

app.post('/api/diagnostics/:id/payouts', withDiag('moneyEdit'), wrap(async (req, res) => {
  const { f, error } = payoutFields(req.body || {}, false);
  if (error) return fail(res, 400, error);
  const dirs = dirFilter(req.user);
  if (dirs && !dirs.includes(f.dir || '')) return fail(res, 403, 'Faqat o‘z yo‘nalishingiz bo‘yicha taqsimlay olasiz');
  const { rows } = await pool.query(`INSERT INTO payouts (diag_id, user_id, dir, work, amount, paid) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [req.params.id, f.user_id, f.dir || '', f.work || '', f.amount, !!f.paid]);
  res.status(201).json(rows[0]);
}));

app.patch('/api/diagnostics/:id/payouts/:pid', withDiag('moneyEdit'), wrap(async (req, res) => {
  if (!UUID.test(req.params.pid)) return fail(res, 404, 'Qator topilmadi');
  const { f, error } = payoutFields(req.body || {}, true);
  if (error) return fail(res, 400, error);
  const dirs = dirFilter(req.user);
  const { rows: cur } = await pool.query('SELECT dir FROM payouts WHERE id = $1 AND diag_id = $2', [req.params.pid, req.params.id]);
  if (!cur[0]) return fail(res, 404, 'Qator topilmadi');
  if (dirs && (!dirs.includes(cur[0].dir) || ('dir' in f && !dirs.includes(f.dir)))) return fail(res, 403, 'Faqat o‘z yo‘nalishingiz bo‘yicha taqsimlay olasiz');
  const keys = Object.keys(f);
  if (!keys.length) return fail(res, 400, 'Yangilanadigan maydon yo‘q');
  await pool.query(`UPDATE payouts SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')} WHERE id = $${keys.length + 1}`, [...keys.map(k => f[k]), req.params.pid]);
  res.json({ ok: true });
}));

app.delete('/api/diagnostics/:id/payouts/:pid', withDiag('moneyEdit'), wrap(async (req, res) => {
  if (!UUID.test(req.params.pid)) return fail(res, 404, 'Qator topilmadi');
  const dirs = dirFilter(req.user);
  const { rowCount } = await pool.query(`DELETE FROM payouts WHERE id = $1 AND diag_id = $2 AND ($3::jsonb IS NULL OR $3::jsonb ? dir)`,
    [req.params.pid, req.params.id, dirs ? JSON.stringify(dirs) : null]);
  if (!rowCount) return fail(res, 404, 'Qator topilmadi');
  res.status(204).end();
}));

// Joriy foydalanuvchiga barcha bizneslar bo'yicha ajratilgan pul
app.get('/api/me/payouts', ready, wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT p.id, d.id AS diag_id, d.name AS biz, p.dir, p.work, p.amount::float AS amount, p.paid FROM payouts p JOIN diagnostics d ON d.id = p.diag_id
     WHERE p.user_id = $1 ORDER BY d.name, p.created_at`, [req.user.id]);
  res.json(rows);
}));

// Rahbar paneli: xodimlar kesimida jami taqsimot
app.get('/api/overview/people', ready, wrap(async (req, res) => {
  const acc = accessOf(req.user, null);
  if (!acc.money) return fail(res, 403, 'Bu amal uchun huquq yo‘q');
  const dirs = dirFilter(req.user);
  const { rows } = await pool.query(
    `SELECT u.id, u.name, count(DISTINCT p.diag_id)::int AS projects, coalesce(sum(p.amount), 0)::float AS amount,
            coalesce(sum(p.amount) FILTER (WHERE p.paid), 0)::float AS paid
     FROM payouts p JOIN users u ON u.id = p.user_id
     WHERE ($1::jsonb IS NULL OR $1::jsonb ? p.dir)
     GROUP BY u.id, u.name ORDER BY amount DESC`, [dirs ? JSON.stringify(dirs) : null]);
  res.json(rows);
}));

/* ---------- SSP: kunlik fakt ---------- */
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const fullEdit = acc => acc.edit && !acc.blocks; // biznesni to'liq boshqaradi (rahbar, PM, PM yordamchisi)

app.get('/api/diagnostics/:id/ssp/facts', withDiag('view'), wrap(async (req, res) => {
  const { rows } = await pool.query(`SELECT row_id, to_char(day, 'YYYY-MM-DD') AS day, value::float AS value FROM ssp_facts WHERE diag_id = $1`, [req.params.id]);
  res.json(rows);
}));

// Bitta katak: {row, day, value} — value null/'' bo'lsa o'chiriladi
app.put('/api/diagnostics/:id/ssp/facts', withDiag('edit'), wrap(async (req, res) => {
  const b = req.body || {};
  const row = str(b.row, 60);
  if (!row || !DAY.test(b.day || '')) return fail(res, 400, 'Katak noto‘g‘ri');
  if (b.value === null || b.value === '' || b.value === undefined) {
    await pool.query('DELETE FROM ssp_facts WHERE diag_id = $1 AND row_id = $2 AND day = $3', [req.params.id, row, b.day]);
    return res.json({ ok: true });
  }
  const v = Number(b.value);
  if (!Number.isFinite(v) || v < 0 || v > 1e13) return fail(res, 400, 'Son noto‘g‘ri');
  await pool.query(`INSERT INTO ssp_facts (diag_id, row_id, day, value, user_id) VALUES ($1,$2,$3,$4,$5)
    ON CONFLICT (diag_id, row_id, day) DO UPDATE SET value = $4, user_id = $5, at = now()`, [req.params.id, row, b.day, v, req.user.id]);
  res.json({ ok: true });
}));

/* ---------- Loyiha boshqaruvi: vazifalar ---------- */
const STATUSES = ['Reja', 'Jarayonda', 'Tekshiruvda', 'Tayyor'];
const TASK_COLS = `id, sort, title, dir, r, a, c, i, to_char(start_day, 'YYYY-MM-DD') AS start_day, to_char(end_day, 'YYYY-MM-DD') AS end_day,
  status, weight, note, link, to_char(done_day, 'YYYY-MM-DD') AS done_day, src`;

function taskFields(b, partial) {
  const f = {};
  const text = (k, max) => { if (k in b) f[k] = typeof b[k] === 'string' ? b[k].trim().slice(0, max) : ''; };
  if (!partial || 'title' in b) { const t = str(b.title, 400); if (!t) return { error: 'Vazifa nomini kiriting (400 belgigacha)' }; f.title = t; }
  text('dir', 60); text('r', 120); text('a', 120); text('c', 120); text('i', 120); text('note', 1000); text('link', 600);
  for (const k of ['start_day', 'end_day', 'done_day']) if (k in b) { if (b[k] && !DAY.test(b[k])) return { error: 'Sana noto‘g‘ri' }; f[k] = b[k] || null; }
  if ('status' in b) { if (!STATUSES.includes(b.status)) return { error: 'Status noto‘g‘ri' }; f.status = b.status; }
  if ('weight' in b) { const w = Number(b.weight); f.weight = b.weight === null || b.weight === '' ? null : Number.isInteger(w) && w >= 1 && w <= 5 ? w : null; }
  if ('sort' in b && Number.isFinite(Number(b.sort))) f.sort = Number(b.sort);
  if (typeof b.src === 'string' && b.src.length <= 80) f.src = b.src;
  return { f };
}
const tasksOf = async id => (await pool.query(`SELECT ${TASK_COLS} FROM tasks WHERE diag_id = $1 ORDER BY sort, created_at`, [id])).rows;

app.get('/api/diagnostics/:id/tasks', withDiag('view'), wrap(async (req, res) => res.json(await tasksOf(req.params.id))));

// Bitta yoki bir nechta vazifa qo'shish: {tasks:[...]} — src takrorlansa o'tkazib yuboriladi
app.post('/api/diagnostics/:id/tasks', withDiag('edit'), wrap(async (req, res) => {
  if (!fullEdit(req.acc)) return fail(res, 403, 'Vazifa qo‘shish huquqi yo‘q');
  const list = Array.isArray(req.body?.tasks) ? req.body.tasks : [req.body || {}];
  if (!list.length || list.length > 500) return fail(res, 400, 'Vazifalar soni noto‘g‘ri');
  const clean = [];
  for (const b of list) { const { f, error } = taskFields(b, false); if (error) return fail(res, 400, error); clean.push(f); }
  let added = 0;
  await tx(async c => {
    const { rows } = await c.query('SELECT coalesce(max(sort), 0)::float AS m FROM tasks WHERE diag_id = $1', [req.params.id]);
    let sort = rows[0].m;
    for (const f of clean) {
      const done = f.status === 'Tayyor' ? (f.done_day || new Date().toISOString().slice(0, 10)) : null;
      const r = await c.query(`INSERT INTO tasks (diag_id, sort, title, dir, r, a, c, i, start_day, end_day, status, weight, note, link, done_day, src, created_by)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT DO NOTHING`,
        [req.params.id, ++sort, f.title, f.dir || '', f.r || '', f.a || '', f.c || '', f.i || '', f.start_day || null, f.end_day || null,
          f.status || 'Reja', f.weight ?? null, f.note || '', f.link || '', done, f.src || null, req.user.id]);
      added += r.rowCount;
    }
    if (added) await c.query('INSERT INTO history (diag_id, user_id, what) VALUES ($1,$2,$3)', [req.params.id, req.user.id, `${added} ta vazifa qo‘shildi`]);
  });
  res.status(201).json({ added, tasks: await tasksOf(req.params.id) });
}));

// To'liq huquqli xodim hamma maydonni o'zgartiradi. Bajaruvchi (ismi mos kelsa) — faqat status (Tayyor'dan tashqari), izoh va havolani:
// «Tayyor»ni Project manager tasdiqlaydi.
app.patch('/api/diagnostics/:id/tasks/:tid', withDiag('edit'), wrap(async (req, res) => {
  if (!UUID.test(req.params.tid)) return fail(res, 404, 'Vazifa topilmadi');
  const { rows: cur } = await pool.query('SELECT r, status FROM tasks WHERE id = $1 AND diag_id = $2', [req.params.tid, req.params.id]);
  const t = cur[0];
  if (!t) return fail(res, 404, 'Vazifa topilmadi');
  let { f, error } = taskFields(req.body || {}, true);
  if (error) return fail(res, 400, error);
  delete f.src;
  if (!fullEdit(req.acc)) {
    if (!t.r || t.r.trim().toLowerCase() !== req.user.name.trim().toLowerCase()) return fail(res, 403, 'Faqat o‘zingiz bajaruvchi bo‘lgan vazifani o‘zgartira olasiz');
    if (t.status === 'Tayyor') return fail(res, 403, 'Tasdiqlangan vazifani faqat Project manager o‘zgartiradi');
    if (f.status === 'Tayyor') return fail(res, 403, '«Tayyor»ni Project manager tasdiqlaydi. Statusni «Tekshiruvda» qiling.');
    f = Object.fromEntries(Object.entries(f).filter(([k]) => ['status', 'note', 'link'].includes(k)));
  }
  if ('status' in f && !('done_day' in f)) f.done_day = f.status === 'Tayyor' ? (t.status === 'Tayyor' ? undefined : new Date().toISOString().slice(0, 10)) : null;
  if (f.done_day === undefined) delete f.done_day;
  const keys = Object.keys(f);
  if (!keys.length) return fail(res, 400, 'Yangilanadigan maydon yo‘q');
  const { rows } = await pool.query(`UPDATE tasks SET ${keys.map((k, n) => `${k} = $${n + 1}`).join(', ')}, updated_at = now() WHERE id = $${keys.length + 1} RETURNING ${TASK_COLS}`,
    [...keys.map(k => f[k]), req.params.tid]);
  res.json(rows[0]);
}));

app.delete('/api/diagnostics/:id/tasks/:tid', withDiag('edit'), wrap(async (req, res) => {
  if (!fullEdit(req.acc)) return fail(res, 403, 'Vazifani o‘chirish huquqi yo‘q');
  if (!UUID.test(req.params.tid)) return fail(res, 404, 'Vazifa topilmadi');
  const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1 AND diag_id = $2', [req.params.tid, req.params.id]);
  if (!rowCount) return fail(res, 404, 'Vazifa topilmadi');
  res.status(204).end();
}));

// Joriy foydalanuvchining barcha bizneslardagi vazifalari (bajaruvchi sifatida)
app.get('/api/me/tasks', ready, wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT t.id, d.id AS diag_id, d.name AS biz, t.title, t.status, to_char(t.end_day, 'YYYY-MM-DD') AS end_day
     FROM tasks t JOIN diagnostics d ON d.id = t.diag_id
     WHERE lower(trim(t.r)) = lower(trim($1)) AND t.status <> 'Tayyor'
       AND ($2 OR EXISTS (SELECT 1 FROM members m WHERE m.diag_id = d.id AND m.user_id = $3))
     ORDER BY t.end_day NULLS LAST LIMIT 100`, [req.user.name, seesAll(req.user), req.user.id]);
  res.json(rows);
}));

/* ---------- Kontent reja ---------- */
const C_TEXT = { time: 20, goal: 40, ctype: 60, vtype: 60, format: 60, status: 40, title: 300, hook: 2000, script: 12000, cta: 2000, ref: 600, link: 600, owner: 120 };
const C_COLS = `id, kind, to_char(day, 'YYYY-MM-DD') AS day, time, goal, ctype, vtype, format, status, title, hook, script, cta, ref, link, owner,
  score::float AS score, views::float AS views, comments::float AS comments`;
function contentFields(b) {
  const f = {};
  for (const k in C_TEXT) if (k in b) f[k] = typeof b[k] === 'string' ? b[k].trim().slice(0, C_TEXT[k]) : '';
  if ('kind' in b) { if (!['plan', 'idea'].includes(b.kind)) return { error: 'Tur noto‘g‘ri' }; f.kind = b.kind; }
  if ('day' in b) { if (b.day && !DAY.test(b.day)) return { error: 'Sana noto‘g‘ri' }; f.day = b.day || null; }
  for (const k of ['score', 'views', 'comments']) if (k in b) {
    const v = Number(b[k]);
    f[k] = b[k] === null || b[k] === '' ? null : Number.isFinite(v) && v >= 0 && v < 1e12 ? v : null;
  }
  return { f };
}

app.get('/api/diagnostics/:id/content', withDiag('view'), wrap(async (req, res) => {
  const { rows } = await pool.query(`SELECT ${C_COLS} FROM content_items WHERE diag_id = $1 ORDER BY day NULLS LAST, time, created_at`, [req.params.id]);
  res.json(rows);
}));

// Kontentni o'zgartirish huquqi bor har bir jamoa a'zosi qo'shadi va tahrirlaydi (ssenariy yozuvchi, mobilograf, SMM)
app.post('/api/diagnostics/:id/content', withDiag('edit'), wrap(async (req, res) => {
  const { f, error } = contentFields(req.body || {});
  if (error) return fail(res, 400, error);
  const keys = Object.keys(f);
  const { rows } = await pool.query(
    `INSERT INTO content_items (diag_id, created_by${keys.map(k => ', ' + k).join('')}) VALUES ($1, $2${keys.map((_, n) => ', $' + (n + 3)).join('')}) RETURNING ${C_COLS}`,
    [req.params.id, req.user.id, ...keys.map(k => f[k])]);
  res.status(201).json(rows[0]);
}));

app.patch('/api/diagnostics/:id/content/:cid', withDiag('edit'), wrap(async (req, res) => {
  if (!UUID.test(req.params.cid)) return fail(res, 404, 'Kontent topilmadi');
  const { f, error } = contentFields(req.body || {});
  if (error) return fail(res, 400, error);
  const keys = Object.keys(f);
  if (!keys.length) return fail(res, 400, 'Yangilanadigan maydon yo‘q');
  const { rows } = await pool.query(
    `UPDATE content_items SET ${keys.map((k, n) => `${k} = $${n + 1}`).join(', ')}, updated_at = now() WHERE id = $${keys.length + 1} AND diag_id = $${keys.length + 2} RETURNING ${C_COLS}`,
    [...keys.map(k => f[k]), req.params.cid, req.params.id]);
  if (!rows[0]) return fail(res, 404, 'Kontent topilmadi');
  res.json(rows[0]);
}));

app.delete('/api/diagnostics/:id/content/:cid', withDiag('edit'), wrap(async (req, res) => {
  if (!fullEdit(req.acc)) return fail(res, 403, 'O‘chirish huquqi yo‘q');
  if (!UUID.test(req.params.cid)) return fail(res, 404, 'Kontent topilmadi');
  const { rowCount } = await pool.query('DELETE FROM content_items WHERE id = $1 AND diag_id = $2', [req.params.cid, req.params.id]);
  if (!rowCount) return fail(res, 404, 'Kontent topilmadi');
  res.status(204).end();
}));

/* ---------- O'sish progressi (kunlik ball suratlari) ---------- */
app.post('/api/diagnostics/:id/snapshot', withDiag('edit'), wrap(async (req, res) => {
  const d = req.body?.data;
  if (!isObj(d) || JSON.stringify(d).length > 20000) return fail(res, 400, 'Ma’lumot noto‘g‘ri');
  await pool.query(`INSERT INTO snapshots (diag_id, day, data) VALUES ($1, current_date, $2::jsonb)
    ON CONFLICT (diag_id, day) DO UPDATE SET data = $2::jsonb`, [req.params.id, JSON.stringify(d)]);
  res.json({ ok: true });
}));
const snapshotsOf = async id => (await pool.query(`SELECT to_char(day, 'YYYY-MM-DD') AS day, data FROM snapshots WHERE diag_id = $1 ORDER BY day`, [id])).rows;
app.get('/api/diagnostics/:id/snapshots', withDiag('view'), wrap(async (req, res) => res.json(await snapshotsOf(req.params.id))));

/* ---------- Biznes egasi uchun havola ---------- */
app.post('/api/diagnostics/:id/share', withDiag('share'), wrap(async (req, res) => {
  const on = req.body?.on;
  const token = on ? newToken() : null; // har safar yangi havola — eskisi ishlamay qoladi
  await pool.query('UPDATE diagnostics SET share_token = $1 WHERE id = $2', [token, req.params.id]);
  res.json({ share_token: token });
}));

// Login talab qilinmaydi. Faqat dashboard va progress uchun kerakli ma'lumot: narx, shartnoma, jamoa, izoh va dalillar berilmaydi.
app.get('/api/share/:token', wrap(async (req, res) => {
  const t = req.params.token;
  if (typeof t !== 'string' || t.length < 20 || t.length > 80) return fail(res, 404, 'Havola topilmadi yoki o‘chirilgan');
  const { rows } = await pool.query('SELECT id, name, cjm, ejm, funnel FROM diagnostics WHERE share_token = $1', [t]);
  const d = rows[0];
  if (!d) return fail(res, 404, 'Havola topilmadi yoki o‘chirilgan');
  const slim = st => {
    const ans = {};
    for (const [k, a] of Object.entries(isObj(st?.ans) ? st.ans : {})) if (a && a.v) ans[k] = { v: a.v };
    return { ind: st?.ind || 'universal', ans, profile: { name: st?.profile?.name || '', date: st?.profile?.date || '' } };
  };
  const bench = {};
  (await pool.query('SELECT industry, key, past, ortacha, yaxshi, ship FROM benchmarks')).rows.forEach(r => {
    (bench[r.industry] ||= {})[r.key] = { past: +r.past, ortacha: +r.ortacha, yaxshi: +r.yaxshi, ship: +r.ship };
  });
  res.json({
    diag: { id: 'share', name: d.name, cjm: slim(d.cjm), ejm: slim(d.ejm), funnel: d.funnel || {}, sim: {} },
    benchmarks: bench, snapshots: await snapshotsOf(d.id), overrides: await overridesList(), stages: await stagesSetting(),
    work: (await pool.query(`SELECT dir, count(*)::int AS total, count(*) FILTER (WHERE status = 'Tayyor')::int AS done,
      count(*) FILTER (WHERE status IN ('Jarayonda', 'Tekshiruvda'))::int AS doing FROM tasks WHERE diag_id = $1 GROUP BY dir ORDER BY dir`, [d.id])).rows,
  });
}));

/* ---------- Savollar muharriri ---------- */
const overridesList = async () => (await pool.query('SELECT id, kind, op, loc, data FROM q_overrides ORDER BY id')).rows;
// Ochiq (kirishsiz) bepul diagnostika sahifasi uchun — admin kiritgan savol o'zgarishlari
app.get('/api/public/overrides', wrap(async (req, res) => res.json(await overridesList())));
app.get('/api/overrides', ready, wrap(async (req, res) => res.json(await overridesList())));

const SUB_TEXT = ['s', 'rc', 'im', 'so', 'dl', 'kpi', 'ow', 'srv'];
function cleanOverride(b) {
  if (!['cjm', 'ejm'].includes(b.kind)) return { error: 'Instrument noto‘g‘ri' };
  if (!['edit', 'addq', 'addsub', 'addblock'].includes(b.op)) return { error: 'Amal noto‘g‘ri' };
  const L = isObj(b.loc) ? b.loc : {}, D = isObj(b.data) ? b.data : {};
  const loc = { scope: L.scope === 'module' ? 'module' : 'core', ind: str(L.ind, 40) || 'universal' };
  const int = v => (Number.isInteger(v) && v >= 0 && v < 1000 ? v : null);
  if (b.op !== 'addblock') { loc.block = str(L.block, 8); if (loc.scope === 'core' && !loc.block) return { error: 'Blok ko‘rsatilmagan' }; }
  if (b.op === 'edit' || b.op === 'addq') { loc.si = int(L.si); if (loc.si === null) return { error: 'Kichik blok ko‘rsatilmagan' }; }
  if (b.op === 'edit') { loc.qi = int(L.qi); if (loc.qi === null) return { error: 'Savol ko‘rsatilmagan' }; }
  const data = {};
  if (b.op === 'edit' || b.op === 'addq') {
    data.text = str(D.text, 600); if (!data.text) return { error: 'Savol matnini kiriting (600 belgigacha)' };
    data.w = Number(D.w); if (!Number.isFinite(data.w) || data.w < 0 || data.w > 10) return { error: 'Og‘irlik 0–10 oralig‘ida bo‘lishi kerak' };
    data.why = typeof D.why === 'string' ? D.why.trim().slice(0, 400) : '';
  } else if (b.op === 'addsub') {
    for (const k of SUB_TEXT) data[k] = typeof D[k] === 'string' ? D[k].trim().slice(0, 400) : '';
    if (!data.s) return { error: 'Kichik blok nomini kiriting' };
    data.dy = Math.min(365, Math.max(1, Math.round(Number(D.dy)) || 30));
    data.ef = Math.min(5, Math.max(1, Math.round(Number(D.ef)) || 3));
    data.ip = Math.min(5, Math.max(1, Math.round(Number(D.ip)) || 3));
  } else {
    if (loc.scope !== 'core') return { error: 'Yangi blok faqat asosiy to‘plamga qo‘shiladi' };
    data.name = str(D.name, 80); if (!data.name) return { error: 'Blok nomini kiriting' };
    data.em = str(D.em, 8) || '📋';
    data.c = /^#[0-9a-fA-F]{6}$/.test(D.c || '') ? D.c : '#2F62EE';
  }
  return { kind: b.kind, op: b.op, loc, data };
}

app.post('/api/overrides', only('admin'), wrap(async (req, res) => {
  const o = cleanOverride(req.body || {});
  if (o.error) return fail(res, 400, o.error);
  const row = await tx(async c => {
    await c.query('LOCK TABLE q_overrides IN EXCLUSIVE MODE');
    if (o.op === 'addblock') { // yangi blok kodi: X01, X02, ... (mavjud B.. kodlari bilan to'qnashmaydi)
      const { rows } = await c.query(`SELECT count(*)::int AS n FROM q_overrides WHERE kind = $1 AND op = 'addblock'`, [o.kind]);
      o.data.id = 'X' + String(rows[0].n + 1).padStart(2, '0');
    }
    if (o.op === 'edit') await c.query(`DELETE FROM q_overrides WHERE kind = $1 AND op = 'edit' AND loc = $2::jsonb`, [o.kind, JSON.stringify(o.loc)]);
    const r = await c.query('INSERT INTO q_overrides (kind, op, loc, data, created_by) VALUES ($1,$2,$3::jsonb,$4::jsonb,$5) RETURNING id, kind, op, loc, data',
      [o.kind, o.op, JSON.stringify(o.loc), JSON.stringify(o.data), req.user.id]);
    return r.rows[0];
  });
  res.status(201).json(row);
}));

// Qo'shilgan savol/blokni tahrirlash (joyi o'zgarmaydi — javoblar buzilmasligi uchun)
app.patch('/api/overrides/:oid', only('admin'), wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT kind, op, loc FROM q_overrides WHERE id = $1', [Number(req.params.oid) || 0]);
  if (!rows[0]) return fail(res, 404, 'Yozuv topilmadi');
  const o = cleanOverride({ ...rows[0], data: req.body?.data });
  if (o.error) return fail(res, 400, o.error);
  if (o.op === 'addblock') { const cur = await pool.query('SELECT data FROM q_overrides WHERE id = $1', [req.params.oid]); o.data.id = cur.rows[0].data.id; }
  await pool.query('UPDATE q_overrides SET data = $1::jsonb WHERE id = $2', [JSON.stringify(o.data), req.params.oid]);
  res.json({ ok: true });
}));

// Faqat «edit» (matn o'zgarishi) bekor qilinadi. Qo'shilgan savollar o'chirilmaydi — keyingi savollarning javoblari siljib ketmasligi uchun.
app.delete('/api/overrides/:oid', only('admin'), wrap(async (req, res) => {
  const { rowCount } = await pool.query(`DELETE FROM q_overrides WHERE id = $1 AND op = 'edit'`, [Number(req.params.oid) || 0]);
  if (!rowCount) return fail(res, 400, 'Faqat matn o‘zgarishini bekor qilish mumkin. Qo‘shilgan savolni hisobdan chiqarish uchun og‘irligini 0 qiling.');
  res.status(204).end();
}));

/* ---------- Xizmatlarning standart narxi ---------- */
app.get('/api/service-prices', ready, wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT key, price::float AS price FROM service_prices');
  res.json(Object.fromEntries(rows.map(r => [r.key, r.price])));
}));

// {key, price} — price null bo'lsa boshlang'ich (dastur ichidagi) narxga qaytadi
app.put('/api/service-prices', only('admin', 'rahbar'), wrap(async (req, res) => {
  const key = req.body?.key, price = req.body?.price;
  if (typeof key !== 'string' || !/^(cjm|ejm):[A-Z0-9_]{1,40}$/.test(key)) return fail(res, 400, 'Xizmat kaliti noto‘g‘ri');
  if (price === null || price === '' || price === undefined) {
    await pool.query('DELETE FROM service_prices WHERE key = $1', [key]);
    return res.json({ ok: true });
  }
  const p = Number(price);
  if (!Number.isFinite(p) || p < 0 || p > 1e13) return fail(res, 400, 'Narx noto‘g‘ri');
  await pool.query(`INSERT INTO service_prices (key, price, updated_by) VALUES ($1,$2,$3)
    ON CONFLICT (key) DO UPDATE SET price = $2, updated_by = $3, updated_at = now()`, [key, p, req.user.id]);
  res.json({ ok: true });
}));

/* ---------- Voronka bosqichlari (admin sozlaydi) ---------- */
const STAGE_KEYS = ['xabardorlik', 'kliklar', 'qiziqish', 'murojaat', 'diagnostika', 'shartnoma', 'qayta', 'tavsiya'];
const stagesSetting = async () => (await pool.query(`SELECT value FROM settings WHERE key = 'funnel_stages'`)).rows[0]?.value || [];
app.get('/api/settings/funnel-stages', ready, wrap(async (req, res) => res.json(await stagesSetting())));
app.put('/api/settings/funnel-stages', only('admin'), wrap(async (req, res) => {
  const list = req.body?.stages;
  if (!Array.isArray(list) || list.length > 40) return fail(res, 400, 'Ro‘yxat noto‘g‘ri');
  const out = [], seen = new Set();
  const lvl = v => { const x = Number(v); return Number.isFinite(x) && x >= 0 && x <= 100 ? x : undefined; };
  for (const s of list) {
    if (!isObj(s) || typeof s.key !== 'string' || seen.has(s.key)) return fail(res, 400, 'Bosqich noto‘g‘ri');
    const custom = /^c_[a-z0-9]{1,24}$/.test(s.key);
    if (!custom && !STAGE_KEYS.includes(s.key)) return fail(res, 400, 'Bosqich kaliti noto‘g‘ri');
    seen.add(s.key);
    const o = { key: s.key, label: str(s.label, 80) || '', icon: str(s.icon, 8) || '', hidden: s.key !== 'shartnoma' && !!s.hidden };
    if (custom) {
      if (!['tanilish', 'ishonch', 'sotuv'].includes(s.group)) return fail(res, 400, 'Yangi bosqich guruhi noto‘g‘ri');
      if (!o.label) return fail(res, 400, 'Yangi bosqich nomini kiriting');
      const b = isObj(s.bench) ? s.bench : {};
      Object.assign(o, { custom: true, group: s.group, val: Math.max(0, Math.round(Number(s.val)) || 0),
        bench: Object.fromEntries(['past', 'ortacha', 'yaxshi', 'ship'].map(l => [l, lvl(b[l])]).filter(([, v]) => v !== undefined)) });
    }
    out.push(o);
  }
  await pool.query(`INSERT INTO settings (key, value, updated_by) VALUES ('funnel_stages', $1::jsonb, $2)
    ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_by = $2, updated_at = now()`, [JSON.stringify(out), req.user.id]);
  res.json(out);
}));

/* ---------- Soha konversiya jadvali ---------- */
const B_KEYS = ['kliklar', 'qiziqish', 'murojaat', 'diagnostika', 'shartnoma', 'qayta', 'tavsiya'];
const B_LEVELS = ['past', 'ortacha', 'yaxshi', 'ship'];
const CHAIN = ['xabardorlik', 'kliklar', 'qiziqish', 'murojaat', 'diagnostika', 'shartnoma'];
const IND = /^[a-z0-9_-]{1,40}$/;

app.get('/api/benchmarks', ready, wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT industry, key, past, ortacha, yaxshi, ship FROM benchmarks');
  const out = {};
  rows.forEach(r => {
    (out[r.industry] ||= {})[r.key] = { past: +r.past, ortacha: +r.ortacha, yaxshi: +r.yaxshi, ship: +r.ship };
  });
  res.json(out);
}));

// Bitta soha jadvalini saqlash: {kliklar:{past,ortacha,yaxshi,ship}, ...}
app.put('/api/benchmarks/:industry', only('admin', 'rahbar'), wrap(async (req, res) => {
  const ind = req.params.industry;
  if (!IND.test(ind)) return fail(res, 400, 'Soha kodi noto‘g‘ri');
  const body = req.body || {};
  const rows = [];
  // Asosiy bosqichlar majburiy; admin qo'shgan bosqichlar (c_…) ixtiyoriy
  const extra = Object.keys(body).filter(k => /^c_[a-z0-9]{1,24}$/.test(k));
  for (const k of [...B_KEYS, ...extra]) {
    if (!isObj(body[k])) return fail(res, 400, `«${k}» qatori yetishmaydi`);
    const v = B_LEVELS.map(l => Number(body[k][l]));
    if (v.some(x => !Number.isFinite(x) || x < 0 || x > 100)) return fail(res, 400, `«${k}»: foizlar 0–100 oralig‘ida bo‘lishi kerak`);
    if (!(v[0] <= v[1] && v[1] <= v[2] && v[2] <= v[3])) return fail(res, 400, `«${k}»: past ≤ o‘rtacha ≤ yaxshi ≤ ship bo‘lishi kerak`);
    rows.push([ind, k, ...v]);
  }
  await tx(async c => {
    for (const r of rows) {
      await c.query(`INSERT INTO benchmarks (industry, key, past, ortacha, yaxshi, ship) VALUES ($1,$2,$3,$4,$5,$6)
        ON CONFLICT (industry, key) DO UPDATE SET past=$3, ortacha=$4, yaxshi=$5, ship=$6, updated_at=now()`, r);
    }
  });
  res.json({ ok: true });
}));

// Haqiqiy diagnostikalar voronkasidan taklif: o'rtacha = mediana, yaxshi = 75-persentil
app.get('/api/benchmarks/:industry/suggest', only('admin', 'rahbar'), wrap(async (req, res) => {
  const ind = req.params.industry;
  const { rows } = await pool.query(
    `SELECT funnel FROM diagnostics WHERE coalesce(nullif(cjm->>'ind',''),'universal') = $1 AND jsonb_typeof(funnel->'vals') = 'object'`, [ind]);
  const samples = Object.fromEntries(B_KEYS.map(k => [k, []]));
  rows.forEach(({ funnel }) => {
    const v = funnel.vals || {}, n = k => Number(v[k]) || 0, st = Number(funnel.students) || 0;
    for (let i = 1; i < CHAIN.length; i++) if (n(CHAIN[i - 1]) > 0 && n(CHAIN[i]) > 0) samples[CHAIN[i]].push(n(CHAIN[i]) / n(CHAIN[i - 1]) * 100);
    if (st > 0) ['qayta', 'tavsiya'].forEach(k => { if (n(k) > 0) samples[k].push(n(k) / st * 100); });
  });
  const q = (arr, p) => {
    const a = [...arr].sort((x, y) => x - y), pos = (a.length - 1) * p, lo = Math.floor(pos), hi = Math.ceil(pos);
    return Math.round((a[lo] + (a[hi] - a[lo]) * (pos - lo)) * 100) / 100;
  };
  const suggestion = {};
  B_KEYS.forEach(k => { if (samples[k].length >= 5) suggestion[k] = { n: samples[k].length, ortacha: q(samples[k], 0.5), yaxshi: q(samples[k], 0.75) }; });
  res.json({ count: rows.length, min: 5, suggestion });
}));

app.use((err, req, res, next) => {
  if (err.code === '23505') {
    const c = String(err.constraint || '');
    return fail(res, 409, c.includes('users') ? 'Bu login band. Boshqa login tanlang.' : 'Bu nomdagi biznes allaqachon mavjud. Boshqa nom tanlang.');
  }
  if (err.type === 'entity.too.large') return fail(res, 413, 'Ma’lumot hajmi juda katta');
  if (err instanceof SyntaxError) return fail(res, 400, 'Noto‘g‘ri JSON');
  console.error(err);
  res.status(500).json({ error: 'Server xatosi' });
});

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Backend ${PORT}-portda ishga tushdi`));
    setInterval(() => pool.query('DELETE FROM sessions WHERE expires_at < now()').catch(() => {}), 6 * 3600e3).unref();
  })
  .catch(e => { console.error('Bazaga ulanib bo‘lmadi:', e); process.exit(1); });
