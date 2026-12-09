// Login/parol, sessiya va huquqlar.
import crypto from 'node:crypto';

/* ---------- Parol (scrypt) ---------- */
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}
export function checkPassword(pw, stored) {
  const [alg, saltHex, keyHex] = String(stored || '').split('$');
  if (alg !== 'scrypt' || !saltHex || !keyHex) return false;
  const key = crypto.scryptSync(pw, Buffer.from(saltHex, 'hex'), 64);
  const want = Buffer.from(keyHex, 'hex');
  return key.length === want.length && crypto.timingSafeEqual(key, want);
}
export const passwordProblem = pw =>
  typeof pw !== 'string' || pw.length < 8 ? 'Parol kamida 8 belgidan iborat bo‘lishi kerak' : pw.length > 200 ? 'Parol juda uzun' : null;

/* ---------- Sessiya ---------- */
export const newToken = () => crypto.randomBytes(32).toString('base64url');
export const tokenHash = t => crypto.createHash('sha256').update(t).digest('hex');
export const SESSION_DAYS = 30;

export function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}
export function sessionCookie(req, token) {
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  return token
    ? `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${secure}`
    : `sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}

/* ---------- Kirishga urinishlarni cheklash (xotirada) ---------- */
const tries = new Map();
export function loginBlocked(key) {
  const t = tries.get(key);
  return !!t && t.n >= 8 && Date.now() - t.at < 10 * 60e3;
}
export function loginFailed(key) {
  const t = tries.get(key);
  if (!t || Date.now() - t.at > 10 * 60e3) tries.set(key, { n: 1, at: Date.now() });
  else t.n++;
}
export const loginOk = key => tries.delete(key);

/* ---------- Huquqlar ---------- */
export const ROLES = ['admin', 'rahbar', 'yordamchi', 'pm', 'pm_yordamchi', 'shogird', 'xodim', 'ega'];
export const MEMBER_ROLES = ['pm', 'pm_yordamchi', 'shogird', 'kuzatuvchi', 'egasi'];
export const TIERS = ['free', 'standart', 'toliq', 'premium'];
// Rahbar yordamchiga bera oladigan huquqlar
export const HELPER_PERMS = ['biz.create', 'diag.edit', 'team', 'money.view', 'money.edit', 'share'];

export const isFull = u => u.role === 'admin' || u.role === 'rahbar';
export const seesAll = u => isFull(u) || u.role === 'yordamchi';
const has = (u, p) => u.role === 'yordamchi' && Array.isArray(u.perms) && u.perms.includes(p);

export const canCreateBiz = u => isFull(u) || has(u, 'biz.create') || u.role === 'ega';

/* Foydalanuvchining bitta biznesdagi huquqlari. member — members jadvalidagi qator (yoki null).
   team: 'all' — istalgan rolni tayinlaydi, 'sub' — PMdan boshqasini, 'shogird' — faqat shogirdlarni.
   blocks: null — barcha bloklar; {cjm:[],ejm:[]} — faqat shu bloklarga javob yoza oladi. */
export function accessOf(u, member) {
  if (isFull(u)) return { view: true, edit: true, team: 'all', money: true, moneyEdit: true, share: true, del: true, blocks: null, role: u.role };
  const a = { view: false, edit: false, team: null, money: false, moneyEdit: false, share: false, del: false, blocks: null, role: null };
  if (u.role === 'yordamchi') {
    a.view = true; a.role = 'yordamchi';
    a.edit = has(u, 'diag.edit');
    a.team = has(u, 'team') ? 'all' : null;
    a.money = has(u, 'money.view') || has(u, 'money.edit');
    a.moneyEdit = has(u, 'money.edit');
    a.share = has(u, 'share');
  }
  if (member) {
    a.view = true; a.role = member.role;
    if (member.role === 'pm') {
      a.edit = true; a.team = a.team || 'sub'; a.money = true; a.moneyEdit = true; a.share = true;
    } else if (member.role === 'pm_yordamchi') {
      a.edit = true; a.team = a.team || 'shogird';
    } else if (member.role === 'egasi') {
      // biznes egasi: o'z biznesini to'liq boshqaradi (diagnostika, instrumentlar, havola), konsalting ichki qismlari (jamoa, pul) yo'q
      a.edit = true; a.share = true; a.del = true;
    } else if (member.role === 'kuzatuvchi') {
      // faqat ko'rish: a.edit, a.money va boshqalar o'zgarmaydi (yordamchi bo'lmasa — hammasi false)
    } else if (!a.edit) {
      a.edit = true;
      a.blocks = member.blocks && typeof member.blocks === 'object' ? { cjm: member.blocks.cjm || [], ejm: member.blocks.ejm || [] } : null;
    }
  }
  return a;
}
