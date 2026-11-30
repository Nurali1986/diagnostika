import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth, ROLE_NAME } from '../auth.jsx';
import { TopBar } from './Home.jsx';
import { DATA } from '../lib/model.js';
import { subsAt, applyServicePrices } from '../lib/overrides.js';
import { fmtSum } from '../lib/report.js';

const Err = ({ children }) => (children ? <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{children}</div> : null);
const PERMS = [
  ['biz.create', 'Biznes qo‘shish'], ['diag.edit', 'Diagnostikani o‘zgartirish'], ['team', 'Jamoa tayinlash (PM, yordamchi, shogird)'],
  ['money.view', 'Pullarni ko‘rish'], ['money.edit', 'Narx yozish va pul taqsimlash'], ['share', 'Biznes egasiga havola berish'],
];
const ROLE_HINT = {
  admin: 'Login/parol yaratadi, savollar va instrumentlarni boshqaradi. Barcha bizneslarni ko‘radi.',
  rahbar: 'Hamma narsani ko‘radi va boshqaradi: bizneslar, jamoa, narxlar, pul taqsimoti.',
  yordamchi: 'Barcha bizneslarni ko‘radi. Qolgan huquqlarni va yo‘nalishlarni rahbar quyida belgilaydi.',
  pm: 'Faqat o‘ziga biriktirilgan bizneslarni ko‘radi va ularda rahbarga teng huquqqa ega. Biznesga rahbar «Jamoa» sahifasida biriktiradi.',
  pm_yordamchi: 'O‘ziga biriktirilgan biznesda ishlarni tashkillashtiradi: shogirdlarni biriktiradi, diagnostikani o‘tkazadi. Pulni boshqarmaydi.',
  shogird: 'Faqat o‘ziga biriktirilgan biznesda, o‘ziga ajratilgan diagnostika bloklari bilan ishlaydi.',
  xodim: 'Aniq lavozimi yo‘q xodim. Faqat o‘ziga biriktirilgan bizneslarni ko‘radi; biznesdagi roli «Jamoa» sahifasida beriladi.',
};

/* ---------------- Foydalanuvchilar ---------------- */
export function AdminUsers() {
  const { user: me, isAdmin } = useAuth();
  const [users, setUsers] = useState(null);
  const [dirs, setDirs] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [nw, setNw] = useState({ login: '', name: '', role: 'pm', password: '' });
  const [open, setOpen] = useState(null);
  const [newDir, setNewDir] = useState('');

  const load = () => api.users().then(setUsers).catch(e => setErr(e.message));
  useEffect(() => { load(); api.directions().then(setDirs).catch(() => {}); }, []);
  const run = async (fn, okMsg) => { setErr(''); setMsg(''); try { await fn(); await load(); if (okMsg) setMsg(okMsg); } catch (e) { setErr(e.message); } };
  const patch = (u, b, okMsg) => run(() => api.patchUser(u.id, b), okMsg);
  const toggleIn = (arr, k) => (arr.includes(k) ? arr.filter(x => x !== k) : [...arr, k]);
  const roles = ['rahbar', 'yordamchi', 'pm', 'pm_yordamchi', 'shogird', 'xodim', ...(isAdmin ? ['admin'] : [])];

  function reset(u) {
    const pw = window.prompt(`${u.name} uchun vaqtinchalik parol (kamida 8 belgi).\nXodim birinchi kirishda uni o‘zi almashtiradi.`);
    if (pw) patch(u, { password: pw }, `✓ ${u.name} uchun vaqtinchalik parol o‘rnatildi. Uni xodimga yetkazing.`);
  }

  return (
    <>
      <TopBar />
      <section className="screen"><div className="wrap pf">
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Foydalanuvchilar</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Platformaga faqat shu yerda yaratilgan hisoblar kira oladi. Yangi xodimga vaqtinchalik parol beriladi — u birinchi kirishda o‘z parolini o‘rnatadi.</p>
        <Err>{err}</Err>
        {msg && <div className="note" style={{ borderColor: 'var(--green)', background: '#E9F9EF', color: '#14532d' }}>{msg}</div>}

        <form className="card pad home-new" style={{ marginTop: 0, marginBottom: 18 }} onSubmit={e => { e.preventDefault(); run(async () => { await api.createUser(nw); setNw({ login: '', name: '', role: nw.role, password: '' }); }, `✓ Hisob yaratildi. Login va vaqtinchalik parolni xodimga yetkazing.`); }}>
          <div className="fld" style={{ flex: 2, minWidth: 180 }}><label>Ism-familiya</label><input value={nw.name} onChange={e => setNw({ ...nw, name: e.target.value })} /></div>
          <div className="fld" style={{ flex: 1, minWidth: 130 }}><label>Login</label><input value={nw.login} onChange={e => setNw({ ...nw, login: e.target.value })} autoComplete="off" /></div>
          <div className="fld" style={{ flex: 1, minWidth: 160 }}><label>Rol</label><select value={nw.role} onChange={e => setNw({ ...nw, role: e.target.value })}>{roles.map(r => <option key={r} value={r}>{ROLE_NAME[r]}</option>)}</select></div>
          <div className="fld" style={{ flex: 1, minWidth: 160 }}><label>Vaqtinchalik parol</label><input value={nw.password} onChange={e => setNw({ ...nw, password: e.target.value })} autoComplete="off" /></div>
          <button className="btn">+ Hisob yaratish</button>
          <div style={{ flexBasis: '100%', color: 'var(--muted)', fontSize: 12.5 }}>{ROLE_HINT[nw.role]}</div>
        </form>

        <div className="card" style={{ overflowX: 'auto' }}>
          {!users ? <div className="pad empty">Yuklanmoqda…</div> : (
            <table>
              <thead><tr><th>Ism-familiya</th><th>Login</th><th>Rol</th><th>Holati</th><th></th></tr></thead>
              <tbody>
                {users.map(u => {
                  const locked = u.role === 'admin' && !isAdmin; // admin hisobini faqat admin o'zgartiradi
                  return (
                    <React.Fragment key={u.id}>
                      <tr style={u.active ? undefined : { opacity: 0.55 }}>
                        <td><b>{u.name}</b>{u.id === me.id ? ' (siz)' : ''}{u.mustChange && <small style={{ color: 'var(--amber)' }}> · parolini hali almashtirmagan</small>}</td>
                        <td>{u.login}</td>
                        <td>{locked || u.id === me.id ? ROLE_NAME[u.role]
                          : <select value={u.role} onChange={e => patch(u, { role: e.target.value })}>{roles.map(r => <option key={r} value={r}>{ROLE_NAME[r]}</option>)}</select>}</td>
                        <td>{u.active ? 'Faol' : 'Bloklangan'}</td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          {u.role === 'yordamchi' && <button className="btn ghost sm" onClick={() => setOpen(open === u.id ? null : u.id)}>{open === u.id ? 'Yopish' : 'Huquqlar'}</button>}{' '}
                          {!locked && <button className="btn ghost sm" onClick={() => reset(u)}>🔑 Parol</button>}{' '}
                          {!locked && u.id !== me.id && <button className="btn ghost sm" onClick={() => patch(u, { active: !u.active })}>{u.active ? 'Bloklash' : 'Ochish'}</button>}
                        </td>
                      </tr>
                      {open === u.id && u.role === 'yordamchi' && (
                        <tr><td colSpan={5} style={{ background: 'var(--gray-l)' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 18, padding: '6px 4px' }}>
                            <div>
                              <div style={{ fontWeight: 800, marginBottom: 6 }}>Yo‘nalishlari</div>
                              <div style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 6 }}>Hech biri belgilanmasa — barcha yo‘nalishlar. Belgilansa, pul taqsimotida faqat shu yo‘nalishlarni ko‘radi va boshqaradi.</div>
                              {dirs.map(d => <label className="chk" key={d.key}><input type="checkbox" checked={u.dirs.includes(d.key)} onChange={() => patch(u, { dirs: toggleIn(u.dirs, d.key) })} /> {d.name}</label>)}
                            </div>
                            <div>
                              <div style={{ fontWeight: 800, marginBottom: 6 }}>Huquqlari</div>
                              <div style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 6 }}>Barcha bizneslarni ko‘rish har doim bor. Qolganini rahbar beradi.</div>
                              {PERMS.map(([k, n]) => <label className="chk" key={k}><input type="checkbox" checked={u.perms.includes(k)} onChange={() => patch(u, { perms: toggleIn(u.perms, k) })} /> {n}</label>)}
                            </div>
                          </div>
                        </td></tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <h3 style={{ margin: '26px 0 10px' }}>Ish yo‘nalishlari</h3>
        <div className="card pad">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>{dirs.map(d => <span className="role-tag" key={d.key}>{d.name}</span>)}</div>
          <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} onSubmit={e => { e.preventDefault(); if (newDir.trim()) run(async () => { await api.addDirection(newDir.trim()); setNewDir(''); setDirs(await api.directions()); }); }}>
            <input value={newDir} onChange={e => setNewDir(e.target.value)} placeholder="Yangi yo‘nalish, masalan: Yuridik" style={{ flex: 1, minWidth: 220 }} />
            <button className="btn ghost">+ Yo‘nalish qo‘shish</button>
          </form>
        </div>
      </div></section>
    </>
  );
}

/* ---------------- Savollar muharriri ---------------- */
const EMPTY_SUB = { s: '', rc: '', im: '', so: '', dl: '', kpi: '', ow: 'Direktor', dy: 30, ip: 3, ef: 3, srv: '' };
const SUB_FIELDS = [['s', 'Kichik blok nomi *'], ['rc', 'Ildiz sabab (muammo bo‘lsa nima sababdan)'], ['im', 'Biznesga ta’siri'], ['so', 'Yechim'], ['dl', 'Natija (deliverable)'], ['kpi', 'Nazorat KPI'], ['ow', 'Mas’ul lavozim']];

function QForm({ initial, onSave, onCancel, saveText }) {
  const [f, setF] = useState(initial);
  return (
    <div style={{ display: 'grid', gap: 8, padding: '10px 0' }}>
      <textarea rows={2} value={f.text} placeholder="Savol matni (HA / QISMAN / YO‘Q deb javob beriladigan shaklda)" onChange={e => setF({ ...f, text: e.target.value })} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ fontSize: 13, fontWeight: 700 }}>Og‘irligi <input type="number" min="0" max="10" step="1" value={f.w} onChange={e => setF({ ...f, w: e.target.value })} style={{ width: 70, marginLeft: 4 }} /></label>
        <input value={f.why} placeholder="Nega muhim (ixtiyoriy)" onChange={e => setF({ ...f, why: e.target.value })} style={{ flex: 1, minWidth: 220 }} />
        <button className="btn sm" onClick={() => onSave({ text: f.text, w: Number(f.w), why: f.why })}>{saveText}</button>
        {onCancel && <button className="btn ghost sm" onClick={onCancel}>Bekor qilish</button>}
      </div>
      <div style={{ color: 'var(--muted)', fontSize: 12 }}>Og‘irlik 1–5: savol ballga qanchalik ta’sir qilishi. 0 — savol ko‘rinadi, lekin ballga ta’sir qilmaydi (hisobdan chiqarish).</div>
    </div>
  );
}

export function AdminQuestions() {
  const [sp, setSp] = useSearchParams();
  const [ov, setOv] = useState(null);
  const [err, setErr] = useState('');
  const [edit, setEdit] = useState(null);
  const [sub, setSub] = useState(null);
  const [blk, setBlk] = useState(null);

  const kind = sp.get('k') === 'ejm' ? 'ejm' : 'cjm';
  const d = DATA[kind];
  const sets = useMemo(() => [
    ...Object.keys(d.CORE_BY_IND).map(i => ({ key: `core:${i}`, scope: 'core', ind: i, name: i === 'universal' ? 'Asosiy bloklar' : `Asosiy bloklar — ${d.INDUSTRIES.find(x => x.k === i)?.n || i}` })),
    ...Object.keys(d.MODULES).map(i => ({ key: `module:${i}`, scope: 'module', ind: i, name: `Soha moduli — ${d.MODULES[i].name}` })),
  ], [d]);
  const set = sets.find(s => s.key === sp.get('s')) || sets[0];
  const blocks = set.scope === 'core' ? d.CORE_BY_IND[set.ind] : [{ id: 'IND', name: d.MODULES[set.ind].name, em: d.MODULES[set.ind].em }];
  const block = blocks.find(b => b.id === sp.get('b')) || blocks[0];
  const loc = { scope: set.scope, ind: set.ind, block: set.scope === 'core' ? block.id : 'IND' };
  const subs = subsAt(d, loc) || [];
  const go = p => setSp({ k: kind, s: set.key, b: block.id, ...p });

  useEffect(() => { api.overrides().then(setOv).catch(e => setErr(e.message)); }, []);
  // O'zgarish saqlangach sahifa qayta yuklanadi — savollar toza holatdan qayta quriladi
  const save = async body => { setErr(''); try { await api.addOverride({ kind, ...body }); window.location.reload(); } catch (e) { setErr(e.message); } };
  const editOf = (si, qi) => (ov || []).find(o => o.kind === kind && o.op === 'edit' && o.loc.scope === loc.scope && o.loc.ind === loc.ind && o.loc.block === loc.block && o.loc.si === si && o.loc.qi === qi);
  const revert = async o => { try { await api.removeOverride(o.id); window.location.reload(); } catch (e) { setErr(e.message); } };
  const total = subs.reduce((a, s) => a + s.q.length, 0);

  return (
    <>
      <TopBar />
      <section className="screen"><div className="wrap pf">
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Savollar muharriri</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
          Diagnostika savollarini tahrirlash va yangilarini qo‘shish. O‘zgarishlar barcha bizneslarga darhol qo‘llanadi. Mavjud javoblar buzilmasligi uchun savollar o‘chirilmaydi — keraksiz savolning og‘irligini 0 qilib, hisobdan chiqarasiz.
        </p>
        <Err>{err}</Err>

        <div className="card pad" style={{ marginBottom: 18, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="fld" style={{ minWidth: 170 }}><label>Instrument</label>
            <select value={kind} onChange={e => setSp({ k: e.target.value })}><option value="cjm">CJM · mijoz yo‘li</option><option value="ejm">EJM · xodim yo‘li</option></select></div>
          <div className="fld" style={{ flex: 1, minWidth: 220 }}><label>To‘plam</label>
            <select value={set.key} onChange={e => setSp({ k: kind, s: e.target.value })}>{sets.map(s => <option key={s.key} value={s.key}>{s.name}</option>)}</select></div>
          {set.scope === 'core' && <div className="fld" style={{ flex: 1, minWidth: 220 }}><label>Blok</label>
            <select value={block.id} onChange={e => go({ b: e.target.value })}>{blocks.map(b => <option key={b.id} value={b.id}>{b.em} {b.name}</option>)}</select></div>}
          {set.scope === 'core' && <button className="btn ghost" style={{ marginBottom: 10 }} onClick={() => setBlk({ name: '', em: '📋' })}>+ Yangi blok</button>}
        </div>

        {blk && (
          <div className="card pad" style={{ marginBottom: 18 }}>
            <h3 style={{ marginBottom: 10 }}>Yangi blok</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input value={blk.em} onChange={e => setBlk({ ...blk, em: e.target.value })} style={{ width: 70 }} title="Belgi (emoji)" />
              <input value={blk.name} placeholder="Blok nomi, masalan: Yuridik tartib" onChange={e => setBlk({ ...blk, name: e.target.value })} style={{ flex: 1, minWidth: 240 }} />
              <button className="btn" onClick={() => save({ op: 'addblock', loc: { scope: 'core', ind: set.ind }, data: blk })}>Qo‘shish</button>
              <button className="btn ghost" onClick={() => setBlk(null)}>Bekor qilish</button>
            </div>
            <div style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 8 }}>Yangi blok {kind.toUpperCase()} auditining oxiriga qo‘shiladi va ballga kiradi. Voronka simulyatsiyasiga ta’sir qilmaydi.</div>
          </div>
        )}

        <h3 style={{ margin: '8px 0 10px' }}>{block.em} {block.name} <small style={{ color: 'var(--muted)', fontWeight: 600 }}>· {subs.length} ta kichik blok · {total} ta savol</small></h3>
        {subs.map((s, si) => (
          <div className="card pad" style={{ marginBottom: 14 }} key={si}>
            <div style={{ fontWeight: 800, fontSize: 15.5, marginBottom: 2 }}>{s.s}</div>
            <div style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 8 }}>Mas’ul: {s.ow || '—'} · muddat: {s.dy} kun · {s.q.length} ta savol</div>
            {s.q.map((q, qi) => {
              const on = edit && edit.si === si && edit.qi === qi, e = editOf(si, qi);
              return (
                <div key={qi} style={{ borderTop: '1px solid var(--line)', padding: '8px 0' }}>
                  {on ? <QForm initial={{ text: q[0], w: q[1], why: q[2] || '' }} saveText="Saqlash" onCancel={() => setEdit(null)}
                    onSave={data => save({ op: 'edit', loc: { ...loc, si, qi }, data })} /> : (
                    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--muted)', fontSize: 12.5, minWidth: 22 }}>{qi + 1}.</span>
                      <div style={{ flex: 1, opacity: q[1] === 0 ? 0.5 : 1 }}>{q[0]}
                        {q[2] && <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>{q[2]}</div>}
                        {q[1] === 0 && <div style={{ color: 'var(--red)', fontSize: 12.5, fontWeight: 700 }}>Hisobdan chiqarilgan (og‘irlik 0)</div>}
                        {e && <div style={{ color: 'var(--blue)', fontSize: 12.5 }}>✎ Tahrirlangan · <button className="fh-link" style={{ color: 'var(--blue)' }} onClick={() => revert(e)}>avvalgi holiga qaytarish</button></div>}
                      </div>
                      <span className="role-tag" title="Og‘irligi">{q[1]}</span>
                      <button className="btn ghost sm" onClick={() => setEdit({ si, qi })}>Tahrirlash</button>
                    </div>
                  )}
                </div>
              );
            })}
            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 4 }}>
              {edit && edit.si === si && edit.qi === 'new'
                ? <QForm initial={{ text: '', w: 3, why: '' }} saveText="Savolni qo‘shish" onCancel={() => setEdit(null)} onSave={data => save({ op: 'addq', loc: { ...loc, si }, data })} />
                : <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => setEdit({ si, qi: 'new' })}>+ Savol qo‘shish</button>}
            </div>
          </div>
        ))}

        {sub ? (
          <div className="card pad">
            <h3 style={{ marginBottom: 10 }}>Yangi kichik blok</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '0 14px' }}>
              {SUB_FIELDS.map(([k, n]) => <div className="fld" key={k}><label>{n}</label><input value={sub[k]} onChange={e => setSub({ ...sub, [k]: e.target.value })} /></div>)}
              <div className="fld"><label>Bajarish muddati, kun</label><input type="number" min="1" max="365" value={sub.dy} onChange={e => setSub({ ...sub, dy: e.target.value })} /></div>
              <div className="fld"><label>Biznesga ta’siri (1–5)</label><input type="number" min="1" max="5" value={sub.ip} onChange={e => setSub({ ...sub, ip: e.target.value })} /></div>
              <div className="fld"><label>Bajarish murakkabligi (1–5)</label><input type="number" min="1" max="5" value={sub.ef} onChange={e => setSub({ ...sub, ef: e.target.value })} /></div>
              <div className="fld"><label>Tegishli xizmat (tijorat taklifi uchun)</label>
                <select value={sub.srv} onChange={e => setSub({ ...sub, srv: e.target.value })}><option value="">— yo‘q —</option>{Object.entries(d.SERVICES).map(([k, v]) => <option key={k} value={k}>{v.n}</option>)}</select></div>
            </div>
            <div style={{ color: 'var(--muted)', fontSize: 12.5, margin: '4px 0 10px' }}>Bu maydonlar «Muammolar» va «30/60/90» sahifalarida ishlatiladi. Kichik blok qo‘shilgach, unga savollar qo‘shasiz.</div>
            <button className="btn" onClick={() => save({ op: 'addsub', loc, data: { ...sub, dy: Number(sub.dy), ip: Number(sub.ip), ef: Number(sub.ef) } })}>Kichik blokni qo‘shish</button>{' '}
            <button className="btn ghost" onClick={() => setSub(null)}>Bekor qilish</button>
          </div>
        ) : <button className="btn ghost" onClick={() => setSub({ ...EMPTY_SUB })}>+ Yangi kichik blok</button>}
      </div></section>
    </>
  );
}

/* ---------------- Xizmatlarning standart narxi ---------------- */
export function AdminPrices() {
  const [map, setMap] = useState(null);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState('');
  const [draft, setDraft] = useState({});

  useEffect(() => { api.servicePrices().then(m => { applyServicePrices(DATA, m); setMap(m); }).catch(e => setErr(e.message)); }, []);
  const drop = key => setDraft(d => { const x = { ...d }; delete x[key]; return x; });
  const set = async (key, price) => {
    setErr('');
    try {
      await api.setServicePrice(key, price);
      const next = { ...map }; if (price === null) delete next[key]; else next[key] = price;
      applyServicePrices(DATA, next); setMap(next); setSaved(key); drop(key);
    } catch (e) { setErr(e.message); }
  };
  const commit = key => {
    const raw = draft[key];
    if (raw === undefined) return;
    const txt = String(raw).replace(/\s/g, '');
    if (txt === '') { if (map[key] != null) set(key, null); else drop(key); return; }
    const v = Number(txt.replace(',', '.'));
    if (!Number.isFinite(v) || v < 0) { setErr('Narx noto‘g‘ri kiritildi.'); return; }
    if (Math.round(v) !== map[key]) set(key, Math.round(v)); else drop(key);
  };

  return (
    <>
      <TopBar />
      <section className="screen"><div className="wrap pf">
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Xizmatlar narxi</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
          Xizmatlarning standart narxi — barcha bizneslar uchun. Tijorat taklifida biznesga alohida narx yozilmagan bo‘lsa, shu yerdagi narx ishlatiladi. Narxni yozib, Enter bosing yoki boshqa katakka o‘ting — darhol saqlanadi.
        </p>
        <Err>{err}</Err>
        {!map ? <div className="card pad empty">Yuklanmoqda…</div> : ['cjm', 'ejm'].map(kind => (
          <div key={kind} style={{ marginBottom: 22 }}>
            <h3 style={{ margin: '0 0 10px' }}>{kind === 'cjm' ? 'CJM · mijoz yo‘li xizmatlari' : 'EJM · xodim yo‘li xizmatlari'}</h3>
            <div className="card" style={{ overflowX: 'auto' }}><table>
              <thead><tr><th>Xizmat</th><th style={{ textAlign: 'right' }}>Boshlang‘ich narx</th><th style={{ textAlign: 'right' }}>Standart narx, so‘m</th><th /></tr></thead>
              <tbody>
                {Object.entries(DATA[kind].SERVICES).map(([k, s]) => {
                  const key = kind + ':' + k, own = map[key] != null;
                  return (
                    <tr key={key}>
                      <td><b>{s.n}</b><div style={{ color: 'var(--muted)', fontSize: 12.5, maxWidth: 560 }}>{s.d}</div></td>
                      <td style={{ textAlign: 'right', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{fmtSum(s.p0 ?? s.p)}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <input type="number" min="0" step="100000" value={draft[key] ?? (own ? map[key] : '')} placeholder={String(s.p0 ?? s.p)}
                          onChange={e => { setSaved(''); setDraft({ ...draft, [key]: e.target.value }); }} onBlur={() => commit(key)} onKeyDown={e => e.key === 'Enter' && e.target.blur()}
                          style={{ width: 170, textAlign: 'right', fontWeight: 800, borderColor: own ? 'var(--blue)' : undefined }} />
                        <div style={{ fontSize: 12, color: saved === key ? 'var(--green)' : 'var(--muted)', marginTop: 2 }}>{saved === key ? '✓ Saqlandi' : own ? 'amalda: ' + fmtSum(map[key]) : 'boshlang‘ich narx amalda'}</div>
                      </td>
                      <td style={{ textAlign: 'right' }}>{own && <button className="btn ghost sm" title="Boshlang‘ich narxga qaytarish" onClick={() => set(key, null)}>↺</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table></div>
          </div>
        ))}
        <div className="note">Bitta biznes uchun alohida narx kerak bo‘lsa, uni shu biznesning «🧾 Tijorat taklifi» sahifasida yozing — u faqat o‘sha biznesga ta’sir qiladi va bu yerdagi standart narxdan ustun turadi.</div>
      </div></section>
    </>
  );
}
