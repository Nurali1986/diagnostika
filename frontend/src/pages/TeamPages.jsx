import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useDiag, scoreSnapshot } from './DiagLayout.jsx';
import { useAuth, MEMBER_NAME, ROLE_NAME } from '../auth.jsx';
import { getBlocks } from '../lib/model.js';
import { allServices, chosenKeys, fmtSum } from '../lib/report.js';
import { byDir } from '../lib/tasks.js';

const p2 = n => String(n).padStart(2, '0');
const fmtDT = s => { const d = new Date(s); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const Err = ({ children }) => (children ? <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{children}</div> : null);
const RANK = { all: 3, sub: 2, shogird: 1 };
const mayAssign = (team, role) => (role === 'pm' ? RANK[team] >= 3 : role === 'pm_yordamchi' ? RANK[team] >= 2 : RANK[team] >= 1);

/* ---------------- Jamoa ---------------- */
function BlocksEditor({ diag, value, onSave, onClose }) {
  const [all, setAll] = useState(!value);
  const [sel, setSel] = useState(() => ({ cjm: new Set(value?.cjm || []), ejm: new Set(value?.ejm || []) }));
  const toggle = (kind, id) => { const s = new Set(sel[kind]); s.has(id) ? s.delete(id) : s.add(id); setSel({ ...sel, [kind]: s }); };
  return (
    <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mo-box small" role="dialog" aria-modal="true">
        <div className="mo-head"><span className="mo-icon">🧩</span><div><h3>Diagnostika bloklarini biriktirish</h3>
          <div className="mo-sub">Shogird faqat belgilangan bloklarni ko‘radi va faqat ularga javob yoza oladi.</div></div></div>
        <div style={{ padding: 18, overflow: 'auto' }}>
          <label className="chk"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> <b>Barcha bloklar</b></label>
          {!all && ['cjm', 'ejm'].map(kind => (
            <div key={kind} style={{ marginTop: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--muted)', marginBottom: 6 }}>{kind === 'cjm' ? 'CJM · mijoz yo‘li' : 'EJM · xodim yo‘li'}</div>
              {getBlocks(kind, (diag[kind] || {}).ind).map(b => (
                <label className="chk" key={b.id}><input type="checkbox" checked={sel[kind].has(b.id)} onChange={() => toggle(kind, b.id)} /> {b.em} {b.name}</label>
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, padding: '12px 18px', borderTop: '1px solid var(--line)' }}>
          <button className="btn" onClick={() => onSave(all ? null : { cjm: [...sel.cjm], ejm: [...sel.ejm] })}>Saqlash</button>
          <button className="btn ghost" onClick={onClose}>Bekor qilish</button>
        </div>
      </div>
    </div>
  );
}

export function TeamPage() {
  const { id } = useParams();
  const { diag, access, setMembers, setShareToken } = useDiag();
  const [users, setUsers] = useState([]);
  const [history, setHistory] = useState([]);
  const [err, setErr] = useState('');
  const [add, setAdd] = useState({ uid: '', role: '' });
  const [editBlocks, setEditBlocks] = useState(null);
  const [copied, setCopied] = useState(false);
  const members = diag.members || [];
  const roles = ['pm', 'pm_yordamchi', 'shogird', 'kuzatuvchi'].filter(r => mayAssign(access.team, r));

  useEffect(() => {
    api.team(id).then(r => { setMembers(r.members); setHistory(r.history); }).catch(e => setErr(e.message));
    if (access.team) api.usersBrief().then(setUsers).catch(() => {});
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async fn => { setErr(''); try { const r = await fn(); if (r?.members) setMembers(r.members); } catch (e) { setErr(e.message); } };
  const save = (uid, role, blocks) => run(() => api.setMember(id, uid, { role, blocks }));
  const blocksTxt = m => (m.role !== 'shogird' ? 'Barcha bloklar' : !m.blocks ? 'Barcha bloklar' : `CJM: ${m.blocks.cjm?.length || 0} ta blok · EJM: ${m.blocks.ejm?.length || 0} ta blok`);
  const free = users.filter(u => !members.some(m => m.id === u.id));
  const link = diag.share_token ? `${window.location.origin}/s/${diag.share_token}` : '';
  const share = async on => { setErr(''); try { const r = await api.setShare(id, on); setShareToken(r.share_token); setCopied(false); } catch (e) { setErr(e.message); } };
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { window.prompt('Havolani nusxalang:', link); } };

  return (
    <section className="screen"><div className="wrap pf">
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Jamoa</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Shu biznesga biriktirilgan xodimlar. Rahbar Project manager tayinlaydi, PM esa yordamchi va shogirdlarni biriktiradi.</p>
      <Err>{err}</Err>

      <div className="card" style={{ marginBottom: 18 }}>
        {members.length === 0 ? <div className="pad empty">Hali hech kim biriktirilmagan.</div> : (
          <table>
            <thead><tr><th>Xodim</th><th>Biznesdagi roli</th><th>Diagnostika bloklari</th><th></th></tr></thead>
            <tbody>
              {members.map(m => {
                const can = access.team && mayAssign(access.team, m.role);
                return (
                  <tr key={m.id}>
                    <td><b>{m.name}</b>{['admin', 'rahbar', 'yordamchi'].includes(m.user_role) && <small style={{ color: 'var(--muted)' }}> · {ROLE_NAME[m.user_role]}</small>}</td>
                    <td>{can && roles.length > 1
                      ? <select value={m.role} onChange={e => save(m.id, e.target.value, m.blocks)}>{roles.map(r => <option key={r} value={r}>{MEMBER_NAME[r]}</option>)}</select>
                      : MEMBER_NAME[m.role]}</td>
                    <td>{blocksTxt(m)}{' '}{can && m.role === 'shogird' && <button className="btn ghost sm" onClick={() => setEditBlocks(m)}>O‘zgartirish</button>}</td>
                    <td style={{ textAlign: 'right' }}>{can && <button className="btn ghost sm" title="Jamoadan olib tashlash"
                      onClick={() => window.confirm(`${m.name} jamoadan olib tashlansinmi?`) && run(() => api.removeMember(id, m.id))}>🗑</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {access.team && (
        <form className="card pad home-new" style={{ marginTop: 0, marginBottom: 18 }} onSubmit={e => { e.preventDefault(); if (add.uid && (add.role || roles[0])) { save(add.uid, add.role || roles[0], null); setAdd({ uid: '', role: add.role }); } }}>
          <div className="fld" style={{ flex: 2, minWidth: 200 }}><label>Xodim</label>
            <select value={add.uid} onChange={e => { const u = free.find(x => x.id === e.target.value); setAdd({ uid: e.target.value, role: u && roles.includes(u.role) ? u.role : add.role }); }}>
              <option value="">— tanlang —</option>{free.map(u => <option key={u.id} value={u.id}>{u.name}{MEMBER_NAME[u.role] ? ` — ${MEMBER_NAME[u.role]}` : ''}</option>)}
            </select></div>
          <div className="fld" style={{ flex: 1, minWidth: 170 }}><label>Roli</label>
            <select value={add.role || roles[0]} onChange={e => setAdd({ ...add, role: e.target.value })}>{roles.map(r => <option key={r} value={r}>{MEMBER_NAME[r]}</option>)}</select></div>
          <button className="btn" disabled={!add.uid}>+ Biriktirish</button>
          <div style={{ flexBasis: '100%', color: 'var(--muted)', fontSize: 12.5 }}>
            Biznesda bitta Project manager bo‘ladi: yangisi tayinlansa, avvalgisi almashadi. Ro‘yxatda xodim yo‘q bo‘lsa — avval admin unga login yaratishi kerak.
          </div>
        </form>
      )}

      {access.share && (
        <div className="card pad" style={{ marginBottom: 18 }}>
          <h3 style={{ marginBottom: 4 }}>🔗 Biznes egasi uchun havola</h3>
          <p style={{ color: 'var(--muted)', fontSize: 13.5, marginBottom: 12 }}>
            Havola orqali biznes egasi login va parolsiz faqat <b>Dashboard simulyatsiyasi</b> va <b>o‘sish progressi</b>ni ko‘radi. Uning o‘zgarishlari saqlanmaydi. Narxlar, tijorat taklifi, pul taqsimoti va jamoa ko‘rinmaydi.
          </p>
          {link ? (
            <>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input readOnly value={link} onFocus={e => e.target.select()} style={{ flex: 1, minWidth: 260 }} />
                <button className="btn" onClick={copy}>{copied ? '✓ Nusxalandi' : 'Nusxalash'}</button>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <button className="btn ghost sm" onClick={() => window.confirm('Yangi havola yaratilsinmi? Eski havola ishlamay qoladi.') && share(true)}>↻ Yangi havola</button>
                <button className="btn ghost sm" onClick={() => window.confirm('Havola o‘chirilsinmi? Biznes egasi endi kira olmaydi.') && share(false)}>✕ Havolani o‘chirish</button>
              </div>
            </>
          ) : <button className="btn" onClick={() => share(true)}>Havola yaratish</button>}
        </div>
      )}

      <h3 style={{ margin: '8px 0 10px' }}>O‘zgarishlar tarixi</h3>
      <div className="card">
        {history.length === 0 ? <div className="pad empty">Hali o‘zgarish yo‘q.</div> : (
          <table><thead><tr><th>Vaqt</th><th>Kim</th><th>Nima</th></tr></thead>
            <tbody>{history.map((h, i) => (
              <tr key={i}><td style={{ color: 'var(--muted)', whiteSpace: 'nowrap' }}>{fmtDT(h.at)}</td><td>{h.name || '—'}</td>
                <td>{[h.answers ? `${h.answers} ta javob` : '', h.what].filter(Boolean).join(' · ')}</td></tr>))}</tbody></table>
        )}
      </div>

      {editBlocks && <BlocksEditor diag={diag} value={editBlocks.blocks} onClose={() => setEditBlocks(null)}
        onSave={b => { save(editBlocks.id, 'shogird', b); setEditBlocks(null); }} />}
    </div></section>
  );
}

/* ---------------- Pullar ---------------- */
const num = v => { const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };

export function MoneyPage() {
  const { id } = useParams();
  const { diag, update, access } = useDiag();
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [users, setUsers] = useState([]);
  const [dirs, setDirs] = useState([]);
  const [err, setErr] = useState('');
  const [nw, setNw] = useState({ user_id: '', dir: '', work: '', amount: '' });

  const load = () => api.payouts(id).then(setRows).catch(e => setErr(e.message));
  useEffect(() => {
    load();
    api.directions().then(setDirs).catch(() => {});
    if (access.moneyEdit) api.usersBrief().then(setUsers).catch(() => {});
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const contract = diag.contract || {};
  const setC = patch => update({ contract: { ...contract, ...patch } });
  const proposal = useMemo(() => {
    const keys = chosenKeys(diag), disc = (diag.cjm || {}).discount || (diag.ejm || {}).discount || 0;
    return Math.round(allServices(diag.prices).filter(s => keys.includes(s.key)).reduce((a, s) => a + s.p, 0) * (1 - disc / 100));
  }, [diag]);
  const run = async fn => { setErr(''); try { await fn(); await load(); } catch (e) { setErr(e.message); } };
  const patchLocal = (pid, patch) => setRows(rs => rs.map(r => (r.id === pid ? { ...r, ...patch } : r)));
  const dirName = k => dirs.find(d => d.key === k)?.name || k || '—';

  if (!rows) return <section className="screen"><div className="wrap"><Err>{err}</Err>{!err && <div className="card pad empty">Yuklanmoqda…</div>}</div></section>;

  // Pulni ko'rish huquqi yo'q xodim — faqat o'ziga ajratilgani
  if (!access.money) {
    const total = rows.reduce((a, r) => a + r.amount, 0);
    return (
      <section className="screen"><div className="wrap">
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Mening pullarim</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Shu biznes bo‘yicha sizga ajratilgan summalar. Taqsimotni rahbar belgilaydi.</p>
        <div className="card">
          {rows.length === 0 ? <div className="pad empty"><span className="em">💰</span>Sizga hali summa ajratilmagan.</div> : (
            <table><thead><tr><th>Yo‘nalish</th><th>Ish</th><th style={{ textAlign: 'right' }}>Summa</th><th>Holati</th></tr></thead>
              <tbody>{rows.map(r => <tr key={r.id}><td>{dirName(r.dir)}</td><td>{r.work || '—'}</td><td style={{ textAlign: 'right', fontWeight: 800 }}>{fmtSum(r.amount)}</td><td>{r.paid ? '✓ To‘langan' : 'Kutilmoqda'}</td></tr>)}
                <tr><td colSpan={2}><b>Jami</b></td><td style={{ textAlign: 'right', fontWeight: 800 }}>{fmtSum(total)}</td><td /></tr></tbody></table>
          )}
        </div>
      </div></section>
    );
  }

  const amount = num(contract.amount);
  const dist = rows.reduce((a, r) => a + r.amount, 0), paid = rows.filter(r => r.paid).reduce((a, r) => a + r.amount, 0);
  const left = amount - dist;
  const byUser = Object.values(rows.reduce((acc, r) => { (acc[r.user_id] ||= { name: r.name, amount: 0, paid: 0 }); acc[r.user_id].amount += r.amount; if (r.paid) acc[r.user_id].paid += r.amount; return acc; }, {}));
  const people = users.length ? users : [...new Map(rows.map(r => [r.user_id, { id: r.user_id, name: r.name }])).values()];
  const E = access.moneyEdit;

  return (
    <section className="screen"><div className="wrap">
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Pullar</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Shartnoma summasi va uning xodimlar o‘rtasidagi taqsimoti. Har bir odamga qiladigan ishi uchun summa qo‘lda yoziladi.</p>
      <Err>{err}</Err>

      <div className="card pad" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 12 }}>Shartnoma</h3>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <label className="chk" style={{ marginBottom: 10 }}><input type="checkbox" disabled={!E} checked={!!contract.signed} onChange={e => setC({ signed: e.target.checked, ...(e.target.checked && !contract.date ? { date: new Date().toISOString().slice(0, 10) } : {}), ...(e.target.checked && !amount ? { amount: proposal } : {}) })} /> <b>Shartnoma tuzildi</b></label>
          <div className="fld" style={{ width: 170 }}><label>Sana</label><input type="date" disabled={!E} value={contract.date || ''} onChange={e => setC({ date: e.target.value })} /></div>
          <div className="fld" style={{ width: 220 }}><label>Shartnoma summasi, so‘m</label><input type="number" min="0" disabled={!E} value={contract.amount ?? ''} onChange={e => setC({ amount: e.target.value === '' ? '' : num(e.target.value) })} /></div>
          {E && <button className="btn ghost sm" style={{ marginBottom: 10 }} onClick={() => setC({ amount: proposal })} title="Tijorat taklifidagi tanlangan xizmatlar summasi (chegirma bilan)">Taklifdan olish: {fmtSum(proposal)}</button>}
        </div>
        <div className="kpis" style={{ marginTop: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
          <div className="kpi"><div className="lb">Shartnoma</div><div className="vl" style={{ fontSize: 22 }}>{fmtSum(amount)}</div></div>
          <div className="kpi"><div className="lb">Xodimlarga taqsimlangan</div><div className="vl" style={{ fontSize: 22 }}>{fmtSum(dist)}</div><div className="sb">{amount ? Math.round(dist / amount * 100) : 0}%</div></div>
          <div className="kpi"><div className="lb">Shundan to‘langan</div><div className="vl" style={{ fontSize: 22 }}>{fmtSum(paid)}</div></div>
          <div className="kpi"><div className="lb">Kompaniyada qoladi</div><div className="vl" style={{ fontSize: 22, color: left < 0 ? 'var(--red)' : 'var(--green)' }}>{fmtSum(left)}</div><div className="sb">{amount ? Math.round(left / amount * 100) : 0}%</div></div>
        </div>
        {left < 0 && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>⚠ Taqsimot shartnoma summasidan {fmtSum(-left)} ga oshib ketdi.</div>}
        {!contract.signed && rows.length > 0 && <div className="note">Shartnoma hali «tuzildi» deb belgilanmagan.</div>}
      </div>

      <h3 style={{ margin: '8px 0 10px' }}>Taqsimot</h3>
      <div className="card" style={{ marginBottom: 18, overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Xodim</th><th>Yo‘nalish</th><th>Qiladigan ishi</th><th style={{ textAlign: 'right' }}>Summa, so‘m</th><th>To‘landi</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 22 }}>Hali taqsimot kiritilmagan.</td></tr>}
            {rows.map(r => (
              <tr key={r.id}>
                <td>{E ? <select value={r.user_id} onChange={e => run(() => api.patchPayout(id, r.id, { user_id: e.target.value }))}>{people.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select> : <b>{r.name}</b>}</td>
                <td>{E ? <select value={r.dir} onChange={e => run(() => api.patchPayout(id, r.id, { dir: e.target.value }))}><option value="">—</option>{dirs.map(d => <option key={d.key} value={d.key}>{d.name}</option>)}</select> : dirName(r.dir)}</td>
                <td>{E ? <input value={r.work} onChange={e => patchLocal(r.id, { work: e.target.value })} onBlur={e => run(() => api.patchPayout(id, r.id, { work: e.target.value }))} style={{ minWidth: 180 }} /> : (r.work || '—')}</td>
                <td style={{ textAlign: 'right' }}>{E ? <input type="number" min="0" value={r.amount} onChange={e => patchLocal(r.id, { amount: num(e.target.value) })} onBlur={e => run(() => api.patchPayout(id, r.id, { amount: num(e.target.value) }))} style={{ width: 150, textAlign: 'right' }} /> : <b>{fmtSum(r.amount)}</b>}</td>
                <td><input type="checkbox" disabled={!E} checked={r.paid} onChange={e => run(() => api.patchPayout(id, r.id, { paid: e.target.checked }))} style={{ width: 18, height: 18 }} /></td>
                <td style={{ textAlign: 'right' }}>{E && <button className="btn ghost sm" onClick={() => window.confirm('Qator o‘chirilsinmi?') && run(() => api.removePayout(id, r.id))}>🗑</button>}</td>
              </tr>
            ))}
            {E && (
              <tr style={{ background: 'var(--gray-l)' }}>
                <td><select value={nw.user_id} onChange={e => setNw({ ...nw, user_id: e.target.value })}><option value="">— xodim —</option>{people.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></td>
                <td><select value={nw.dir} onChange={e => setNw({ ...nw, dir: e.target.value })}><option value="">—</option>{dirs.map(d => <option key={d.key} value={d.key}>{d.name}</option>)}</select></td>
                <td><input value={nw.work} placeholder="Masalan: Sotuv skriptlari" onChange={e => setNw({ ...nw, work: e.target.value })} style={{ minWidth: 180 }} /></td>
                <td style={{ textAlign: 'right' }}><input type="number" min="0" value={nw.amount} placeholder="0" onChange={e => setNw({ ...nw, amount: e.target.value })} style={{ width: 150, textAlign: 'right' }} /></td>
                <td colSpan={2} style={{ textAlign: 'right' }}><button className="btn sm" disabled={!nw.user_id}
                  onClick={() => run(async () => { await api.addPayout(id, { ...nw, amount: num(nw.amount) }); setNw({ user_id: '', dir: nw.dir, work: '', amount: '' }); })}>+ Qo‘shish</button></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {byUser.length > 0 && (
        <>
          <h3 style={{ margin: '8px 0 10px' }}>Xodimlar kesimida</h3>
          <div className="card"><table>
            <thead><tr><th>Xodim</th><th style={{ textAlign: 'right' }}>Ajratilgan</th><th style={{ textAlign: 'right' }}>To‘langan</th><th style={{ textAlign: 'right' }}>Shartnomadan ulushi</th></tr></thead>
            <tbody>{byUser.map(u => <tr key={u.name}><td><b>{u.name}</b>{u.name === user.name ? ' (siz)' : ''}</td><td style={{ textAlign: 'right' }}>{fmtSum(u.amount)}</td><td style={{ textAlign: 'right' }}>{fmtSum(u.paid)}</td><td style={{ textAlign: 'right' }}>{amount ? (u.amount / amount * 100).toFixed(1).replace('.', ',') + '%' : '—'}</td></tr>)}</tbody>
          </table></div>
        </>
      )}
    </div></section>
  );
}

/* ---------------- O'sish progressi ---------------- */
const pct = v => (v == null ? '—' : String(v).replace('.', ',') + '%');
const LINES = [['overall', 'Umumiy', '#0f172a'], ['cjm', 'CJM', '#2F62EE'], ['ejm', 'EJM', '#7C4DFF']];

function Chart({ points }) {
  const W = 720, H = 240, L = 40, R = 14, T = 14, B = 30;
  const n = points.length, x = i => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1)), y = v => T + (100 - v) * (H - T - B) / 100;
  const step = Math.max(1, Math.ceil(n / 8));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Ballar vaqt bo‘yicha">
      {[0, 25, 50, 75, 100].map(v => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#E5E9F2" /><text x={L - 6} y={y(v) + 4} fontSize="11" textAnchor="end" fill="#8A93A6">{v}%</text></g>)}
      {points.map((p, i) => (i % step === 0 || i === n - 1) && <text key={i} x={x(i)} y={H - 8} fontSize="11" textAnchor="middle" fill="#8A93A6">{p.day.slice(8, 10)}.{p.day.slice(5, 7)}</text>)}
      {LINES.map(([k, , c]) => {
        const pts = points.map((p, i) => (p.data[k] == null ? null : [x(i), y(p.data[k])])).filter(Boolean);
        if (!pts.length) return null;
        return <g key={k}><polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={c} strokeWidth={k === 'overall' ? 3 : 2} strokeLinejoin="round" />
          {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={k === 'overall' ? 4 : 3} fill={c} />)}</g>;
      })}
    </svg>
  );
}

export function ProgressPage() {
  const { id } = useParams();
  const ctx = useDiag();
  const { diag, share } = ctx;
  const [snaps, setSnaps] = useState(share ? ctx.snapshots : null);
  const [err, setErr] = useState('');
  const [work, setWork] = useState(share ? ctx.work : []);
  const [dirs, setDirs] = useState([]);
  useEffect(() => {
    if (share) return;
    api.snapshots(id).then(setSnaps).catch(e => setErr(e.message));
    api.tasks(id).then(t => setWork(byDir(t))).catch(() => {});
    api.directions().then(setDirs).catch(() => {});
  }, [id, share]);
  const DIR = { marketing: 'Marketing', sotuv: 'Sotuv', moliya: 'Moliya', hr: 'HR', boshqaruv: 'Boshqaruv', product: 'Product', ai: 'AI' };
  const dirLabel = k => (k ? dirs.find(d => d.key === k)?.name || DIR[k] || k : 'Yo‘nalishsiz');
  const wTot = work.reduce((a, w) => ({ total: a.total + w.total, done: a.done + w.done, doing: a.doing + w.doing }), { total: 0, done: 0, doing: 0 });
  const WorkBlock = () => (wTot.total === 0 ? null : (
    <div className="card pad" style={{ marginBottom: 18 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <h3>Ishlar bajarilishi</h3><b style={{ fontSize: 22, color: 'var(--green)' }}>{Math.round(wTot.done / wTot.total * 100)}%</b>
        <span style={{ color: 'var(--muted)', fontSize: 13.5 }}>{wTot.done} / {wTot.total} ta vazifa tayyor · {wTot.doing} tasi jarayonda</span>
      </div>
      {work.map(w => (
        <div key={w.dir} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 4 }}><b>{dirLabel(w.dir)}</b><span style={{ color: 'var(--muted)' }}>{w.done} / {w.total}</span></div>
          <div className="wbar"><i style={{ width: w.done / w.total * 100 + '%' }} /><em style={{ width: w.doing / w.total * 100 + '%' }} /></div>
        </div>
      ))}
    </div>
  ));

  // Haqiqiy javoblar bo'yicha (simulyatsiyasiz) joriy holat
  const now = useMemo(() => scoreSnapshot({ ...diag, sim: {} }), [diag.cjm, diag.ejm]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!snaps) return <section className="screen"><div className="wrap"><Err>{err}</Err>{!err && <div className="card pad empty">Yuklanmoqda…</div>}</div></section>;

  const today = new Date().toISOString().slice(0, 10);
  const points = now.overall == null ? snaps : [...snaps.filter(s => s.day !== today), { day: today, data: now }];
  if (!points.length) return <section className="screen"><div className="wrap"><WorkBlock /><div className="card pad empty"><span className="em">📈</span><h3>Progress uchun ma’lumot yetarli emas</h3><p style={{ marginTop: 8 }}>Diagnostika javoblari kiritilgach, ballar shu yerda kunma-kun yozib boriladi.</p></div></div></section>;
  const first = points[0].data, d = k => (now[k] == null || first[k] == null ? null : Math.round((now[k] - first[k]) * 10) / 10);
  const Delta = ({ v }) => (v == null || Math.abs(v) < 0.05 ? <span style={{ color: 'var(--muted)' }}>o‘zgarmagan</span>
    : <b style={{ color: v > 0 ? 'var(--green)' : 'var(--red)' }}>{v > 0 ? '▲ +' : '▼ −'}{String(Math.abs(v)).replace('.', ',')} p.</b>);

  return (
    <section className="screen"><div className="wrap">
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>O‘sish progressi</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Diagnostika ballari vaqt bo‘yicha qanday o‘zgargani. Boshlang‘ich nuqta — {points[0].day.split('-').reverse().join('.')}.</p>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', marginBottom: 18 }}>
        {LINES.map(([k, n, c]) => (
          <div className="kpi" key={k}><div className="lb">{n === 'Umumiy' ? 'Umumiy tizim darajasi' : n === 'CJM' ? 'CJM · mijoz yo‘li' : 'EJM · xodim yo‘li'}</div>
            <div className="vl" style={{ color: c }}>{pct(now[k])}</div><div className="sb">boshida {pct(first[k])} · <Delta v={d(k)} /></div></div>
        ))}
      </div>
      <WorkBlock />
      <div className="card pad" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 8, fontSize: 13, fontWeight: 700 }}>
          {LINES.map(([k, n, c]) => <span key={k}><i style={{ display: 'inline-block', width: 14, height: 4, borderRadius: 2, background: c, verticalAlign: 'middle', marginRight: 6 }} />{n}</span>)}
        </div>
        <Chart points={points} />
        {points.length === 1 && <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 8 }}>Hozircha bitta o‘lchov bor. Javoblar yangilangan sari grafik to‘lib boradi.</p>}
      </div>
      {['cjm', 'ejm'].map(kind => {
        const blocks = getBlocks(kind, (diag[kind] || {}).ind).filter(b => now.blocks[kind][b.id] != null);
        if (!blocks.length) return null;
        return (
          <div className="card" style={{ marginBottom: 18 }} key={kind}>
            <table>
              <thead><tr><th>{kind === 'cjm' ? 'CJM bloklari' : 'EJM bloklari'}</th><th style={{ textAlign: 'right' }}>Boshida</th><th style={{ textAlign: 'right' }}>Hozir</th><th style={{ textAlign: 'right' }}>O‘zgarish</th></tr></thead>
              <tbody>{blocks.map(b => {
                const a = first.blocks?.[kind]?.[b.id], z = now.blocks[kind][b.id];
                return <tr key={b.id}><td>{b.em} {b.name}</td><td style={{ textAlign: 'right' }}>{pct(a)}</td><td style={{ textAlign: 'right', fontWeight: 800 }}>{pct(z)}</td>
                  <td style={{ textAlign: 'right' }}><Delta v={a == null ? null : Math.round((z - a) * 10) / 10} /></td></tr>;
              })}</tbody>
            </table>
          </div>
        );
      })}
      {!share && wTot.total === 0 && <div className="note">Ishlar bajarilishi foizi «📋 Loyiha boshqaruvi»ga vazifalar qo‘shilgach shu sahifada ko‘rinadi.</div>}
    </div></section>
  );
}
