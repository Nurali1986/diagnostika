import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import Logo from '../components/Logo.jsx';
import { useAuth, UserMenu, MEMBER_NAME, ROLE_NAME, SEES_ALL } from '../auth.jsx';
import { fmtSum } from '../lib/report.js';
import { tierOf } from '../lib/tiers.js';

const p2 = n => String(n).padStart(2, '0');
const fmtDate = s => { const d = new Date(s); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const num = v => Number(v) || 0;

// Bosh sahifalar uchun umumiy sarlavha
export function TopBar() {
  const { isFull, isAdmin } = useAuth();
  const tab = ({ isActive }) => (isActive ? 'on' : '');
  return (
    <header className="no-print"><div className="wrap hd">
      <Logo />
      <nav className="nav tabs">
        <NavLink to="/bizneslar" className={tab}>🗂️ Bizneslar</NavLink>
        {isFull && <NavLink to="/admin/arizalar" className={tab}>📨 Arizalar</NavLink>}
        {isFull && <NavLink to="/admin/users" className={tab}>👤 Foydalanuvchilar</NavLink>}
        {isAdmin && <NavLink to="/admin/savollar" className={tab}>📝 Savollar</NavLink>}
        {isFull && <NavLink to="/admin/narxlar" className={tab}>💵 Xizmatlar narxi</NavLink>}
        {isAdmin && <NavLink to="/admin/voronka" className={tab}>🔻 Voronka bosqichlari</NavLink>}
        {isFull && <NavLink to="/admin/benchmarks" className={tab}>⚙️ Soha konversiya jadvali</NavLink>}
      </nav>
      <UserMenu />
    </div></header>
  );
}

export default function Home() {
  const nav = useNavigate();
  const { user, canCreate } = useAuth();
  const [items, setItems] = useState(null);
  const [people, setPeople] = useState(null);
  const [mine, setMine] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.list().then(setItems).catch(e => setErr(e.message));
  useEffect(() => {
    load();
    api.myPayouts().then(setMine).catch(() => {});
    api.myTasks().then(setMyTasks).catch(() => {});
    api.people().then(setPeople).catch(() => setPeople(null)); // pulni ko'rish huquqi bo'lmasa — ko'rsatilmaydi
  }, []);

  async function create(e) {
    e.preventDefault();
    if (!name.trim()) { setErr('Biznes nomini kiriting.'); return; }
    setBusy(true); setErr('');
    try {
      const d = await api.create(name.trim());
      nav(`/d/${d.id}/profil`); // 1-qadam: kompaniya profili → yo'nalish → CJM/EJM
    } catch (e2) { setErr(e2.message); setBusy(false); }
  }

  async function remove(d) {
    if (!window.confirm(`«${d.name}» biznesi va uning barcha ma’lumotlari butunlay o‘chirilsinmi? Bu amalni qaytarib bo‘lmaydi.`)) return;
    try { await api.remove(d.id); load(); } catch (e) { setErr(e.message); }
  }

  const money = !!items?.some(d => d.access.money);
  const withMoney = (items || []).filter(d => d.access.money);
  const tot = withMoney.reduce((a, d) => ({ c: a.c + num(d.contract?.amount), d: a.d + num(d.distributed), p: a.p + num(d.paid) }), { c: 0, d: 0, p: 0 });
  const pmOf = d => d.team.find(m => m.role === 'pm')?.name;

  return (
    <>
      <TopBar />
      <section className="screen"><div className="wrap wide">
        <div className="hero">
          <span className="eyebrow">Tizim Markaz · Diagnostika platformasi</span>
          <h1>Salom, {user.name.split(' ')[0]}</h1>
          <p>{user.role === 'xodim' ? 'Xodim' : ROLE_NAME[user.role]}. {!SEES_ALL.includes(user.role) ? 'Quyida sizga biriktirilgan bizneslar ko‘rsatilgan.' : 'Bizneslar, jamoalar va diagnostika holati — bitta sahifada.'}</p>
        </div>

        {canCreate && (
          <form className="card pad home-new" onSubmit={create}>
            <div className="fld" style={{ flex: 1, minWidth: 240 }}>
              <label>Yangi biznes nomi</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Masalan: Alfa Group" maxLength={200} />
            </div>
            <button className="btn" disabled={busy}>+ Biznes qo‘shish</button>
          </form>
        )}
        {err && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{err}</div>}

        {money && (
          <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', marginTop: 22 }}>
            <div className="kpi"><div className="lb">Bizneslar</div><div className="vl">{items.length}</div><div className="sb">shartnoma tuzilgan: {withMoney.filter(d => d.contract?.signed).length}</div></div>
            <div className="kpi"><div className="lb">Shartnomalar summasi</div><div className="vl" style={{ fontSize: 22 }}>{fmtSum(tot.c)}</div></div>
            <div className="kpi"><div className="lb">Xodimlarga taqsimlangan</div><div className="vl" style={{ fontSize: 22 }}>{fmtSum(tot.d)}</div><div className="sb">to‘langan: {fmtSum(tot.p)}</div></div>
            <div className="kpi"><div className="lb">Kompaniyada qoladi</div><div className="vl" style={{ fontSize: 22, color: tot.c - tot.d < 0 ? 'var(--red)' : 'var(--green)' }}>{fmtSum(tot.c - tot.d)}</div></div>
          </div>
        )}

        <h3 style={{ margin: '26px 0 12px' }}>Bizneslar</h3>
        {items === null && !err && <div className="card pad empty">Yuklanmoqda…</div>}
        {items && items.length === 0 && (
          <div className="card pad empty"><span className="em">🗂️</span>{canCreate ? 'Hali biznes yo‘q. Yuqorida nom kiritib, birinchisini qo‘shing.' : 'Sizga hali biznes biriktirilmagan.'}</div>
        )}
        {items && items.length > 0 && (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Biznes</th><th>Jamoa</th><th>Diagnostika</th><th>Ishlar</th>{money && <><th style={{ textAlign: 'right' }}>Shartnoma</th><th style={{ textAlign: 'right' }}>Taqsimlangan</th></>}<th>Oxirgi o‘zgarish</th><th></th></tr></thead>
              <tbody>
                {items.map(d => (
                  <tr key={d.id}>
                    <td><Link to={`/d/${d.id}`} className="home-name">{d.name}</Link>
                      {MEMBER_NAME[d.access.role] && d.access.role !== 'egasi' && <div><span className="role-tag">{MEMBER_NAME[d.access.role]}</span></div>}
                      {d.tier && <div><span className="role-tag tf-tag">{tierOf(d.tier)?.name}</span>{d.owner && <small className="mu"> · {d.owner.name}, +{d.owner.phone}</small>}</div>}
                      {d.tier_request && <div><Link to={`/d/${d.id}/tarif`} className="tf-req">So‘rov: «{tierOf(d.tier_request.tier)?.name}» tarifi</Link></div>}</td>
                    <td>{pmOf(d) ? <><b>{pmOf(d)}</b><small style={{ color: 'var(--muted)' }}> · PM</small></> : <span style={{ color: 'var(--muted)' }}>PM tayinlanmagan</span>}
                      {d.team.length > 1 && <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>+ {d.team.length - 1} kishi</div>}</td>
                    <td>{d.score?.overall != null ? <b>{String(d.score.overall).replace('.', ',')}%</b> : '—'}
                      <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>CJM {d.cjm_answered || 0} · EJM {d.ejm_answered || 0} javob</div></td>
                    <td>{d.tasks?.total ? <><b>{Math.round(d.tasks.done / d.tasks.total * 100)}%</b> <small style={{ color: 'var(--muted)' }}>{d.tasks.done}/{d.tasks.total}</small>
                      <div style={{ fontSize: 12.5, color: d.tasks.late ? 'var(--red)' : 'var(--muted)' }}>{d.tasks.late ? `${d.tasks.late} ta muddati o‘tgan` : d.tasks.next ? `keyingi muddat: ${d.tasks.next.split('-').reverse().join('.')}` : 'hammasi tayyor'}</div></> : <span style={{ color: 'var(--muted)' }}>—</span>}</td>
                    {money && <>
                      <td style={{ textAlign: 'right' }}>{d.access.money ? (num(d.contract?.amount) ? <><b>{fmtSum(num(d.contract.amount))}</b>{!d.contract.signed && <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>tuzilmagan</div>}</> : '—') : ''}</td>
                      <td style={{ textAlign: 'right' }}>{d.access.money ? (num(d.distributed) ? fmtSum(d.distributed) : '—') : ''}</td>
                    </>}
                    <td style={{ color: 'var(--muted)' }}>{fmtDate(d.updated_at)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <Link className="btn sm" to={`/d/${d.id}`}>Dashboard</Link>{' '}
                      <Link className="btn ghost sm" to={`/d/${d.id}/cjm`}>CJM</Link>{' '}
                      <Link className="btn ghost sm" to={`/d/${d.id}/ejm`}>EJM</Link>{' '}
                      {d.access.del && <button className="btn ghost sm" onClick={() => remove(d)} title="O‘chirish">🗑</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {people && people.length > 0 && (
          <>
            <h3 style={{ margin: '26px 0 12px' }}>Xodimlar kesimida pul taqsimoti</h3>
            <div className="card" style={{ overflowX: 'auto' }}><table>
              <thead><tr><th>Xodim</th><th style={{ textAlign: 'right' }}>Loyihalar</th><th style={{ textAlign: 'right' }}>Ajratilgan</th><th style={{ textAlign: 'right' }}>To‘langan</th><th style={{ textAlign: 'right' }}>Qoldi</th></tr></thead>
              <tbody>{people.map(p => <tr key={p.id}><td><b>{p.name}</b></td><td style={{ textAlign: 'right' }}>{p.projects}</td><td style={{ textAlign: 'right' }}>{fmtSum(p.amount)}</td><td style={{ textAlign: 'right' }}>{fmtSum(p.paid)}</td><td style={{ textAlign: 'right', fontWeight: 800 }}>{fmtSum(p.amount - p.paid)}</td></tr>)}</tbody>
            </table></div>
          </>
        )}

        {myTasks.length > 0 && (
          <>
            <h3 style={{ margin: '26px 0 12px' }}>Mening vazifalarim</h3>
            <div className="card" style={{ overflowX: 'auto' }}><table>
              <thead><tr><th>Vazifa</th><th>Biznes</th><th>Muddat</th><th>Status</th></tr></thead>
              <tbody>{myTasks.map(t => { const late = t.end_day && t.end_day < new Date().toISOString().slice(0, 10); return (
                <tr key={t.id}><td><Link to={`/d/${t.diag_id}/ishlar`} className="home-name" style={{ fontSize: 14 }}>{t.title}</Link></td><td>{t.biz}</td>
                  <td style={{ color: late ? 'var(--red)' : 'inherit', whiteSpace: 'nowrap' }}>{t.end_day ? t.end_day.split('-').reverse().join('.') : '—'}{late ? ' · kechikkan' : ''}</td><td>{t.status}</td></tr>); })}</tbody>
            </table></div>
          </>
        )}

        {mine.length > 0 && (
          <>
            <h3 style={{ margin: '26px 0 12px' }}>Mening pullarim</h3>
            <div className="card" style={{ overflowX: 'auto' }}><table>
              <thead><tr><th>Biznes</th><th>Qiladigan ishim</th><th style={{ textAlign: 'right' }}>Summa</th><th>Holati</th></tr></thead>
              <tbody>
                {mine.map(r => <tr key={r.id}><td><Link to={`/d/${r.diag_id}/pullar`} className="home-name" style={{ fontSize: 14 }}>{r.biz}</Link></td><td>{r.work || '—'}</td><td style={{ textAlign: 'right', fontWeight: 800 }}>{fmtSum(r.amount)}</td><td>{r.paid ? '✓ To‘langan' : 'Kutilmoqda'}</td></tr>)}
                <tr><td colSpan={2}><b>Jami</b></td><td style={{ textAlign: 'right', fontWeight: 800 }}>{fmtSum(mine.reduce((a, r) => a + r.amount, 0))}</td><td /></tr>
              </tbody>
            </table></div>
          </>
        )}
      </div></section>
    </>
  );
}
