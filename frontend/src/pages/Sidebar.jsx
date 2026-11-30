import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useParams } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { INDUSTRIES } from '../data/cjm.js';

/* Biznes ichidagi chap menyu: instrumentlar 8 ta bo'limga yig'ilgan.
   to — mavjud sahifa; soon — hali qurilmagan instrument (shablon kutilmoqda), /d/:id/i/<soon> sahifasida izoh ko'rsatiladi.
   need — kimga ko'rinishi: 'full' (profil va yo'nalishni o'zgartira oladiganlar), 'money' (pulni ko'ra oladiganlar). */
export const MENU = [
  { key: 'diag', icon: '🩺', title: 'Diagnostika', items: [
    { to: '', end: true, icon: '📊', label: 'Dashboard' },
    { to: 'bottleneck', icon: '🚧', label: 'Bottleneck' },
    { to: 'profil', icon: '🏢', label: 'Kompaniya profili', need: 'full' },
    { to: 'yonalish', icon: '🧩', label: 'Yo‘nalish', need: 'full' },
    { to: 'cjm', icon: '🧭', label: 'CJM diagnostika', prog: 'cjm' },
    { to: 'ejm', icon: '👥', label: 'EJM diagnostika', prog: 'ejm' },
    { to: 'muammolar', icon: '🔍', label: 'Muammolar' },
  ] },
  { key: 'yechim', icon: '💡', title: 'Yechim', items: [
    { to: 'reja', icon: '🗓️', label: '30 / 60 / 90 kunlik reja' },
    { to: 'taklif', icon: '🧾', label: 'Tijorat taklifi', need: 'money' },
  ] },
  { key: 'boshqaruv', icon: '🎛️', title: 'Boshqaruv', items: [
    { to: 'ishlar', icon: '📋', label: 'Loyiha boshqaruvi' },
    { to: 'ssp', icon: '📅', label: 'SSP jadval' },
    { to: 'jamoa', icon: '👥', label: 'Jamoa' },
    { to: 'progress', icon: '📈', label: 'Progress' },
    { to: 'pullar', icon: '💰', label: 'Pullar' },
  ] },
  { key: 'moliya', icon: '🏦', title: 'Moliya', items: [
    { to: 'tannarx', icon: '🧮', label: 'Tannarx' },
    { soon: 'moliyaviy-reja', icon: '📑', label: 'Moliyaviy reja' },
    { to: 'moliya-model', icon: '📐', label: 'Moliyaviy model' },
    { soon: 'cash-flow', icon: '💵', label: 'Cash flow' },
    { soon: 'pnl', icon: '📊', label: 'P&L' },
  ] },
  { key: 'marketing', icon: '📣', title: 'Marketing', items: [
    { to: 'marketing-reja', icon: '🎯', label: 'Marketing strategik reja' },
    { to: 'kontent', icon: '🗓️', label: 'Kontent reja' },
  ] },
  { key: 'sotuv', icon: '💼', title: 'Sotuv', items: [
    { soon: 'crm', icon: '🗃️', label: 'CRM' },
    { soon: 'skriptlar', icon: '💬', label: 'Skriptlar' },
  ] },
  { key: 'hr', icon: '🧑‍🤝‍🧑', title: 'HR', items: [
    { soon: 'org-model', icon: '🏛️', label: 'ORG model' },
    { soon: 'xodimlar-bazasi', icon: '📇', label: 'Xodimlar bazasi' },
    { soon: 'motivatsiya', icon: '🏆', label: 'Motivatsiya tizimi' },
    { soon: 'team-building', icon: '🎉', label: 'Team building' },
    { soon: 'lavozim-majburiyatlari', icon: '📜', label: 'Lavozim majburiyatlari' },
    { soon: 'pre-boarding', icon: '📨', label: 'Pre-boarding' },
    { soon: 'on-boarding', icon: '🚀', label: 'On-boarding' },
    { soon: 'off-boarding', icon: '👋', label: 'Off-boarding' },
  ] },
  { key: 'product', icon: '📦', title: 'Product', items: [
    { soon: 'product', icon: '🧪', label: 'Mahsulot instrumentlari' },
  ] },
];
export const findSoon = key => { for (const g of MENU) { const it = g.items.find(i => i.soon === key); if (it) return { group: g, item: it }; } return null; };

const visible = (it, d) => !it.need || (it.need === 'full' ? d.fullEdit : d.access.money);
const load = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yo'q */ } };

export default function Sidebar({ prog, shown, mobOpen, onNavigate }) {
  const { id } = useParams();
  const d = useDiag();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() => load('sbarOpen', { diag: true, yechim: true, boshqaruv: true }));
  const base = `/d/${id}`;
  const rest = pathname.slice(base.length).replace(/^\//, '');
  const isActive = it => (it.soon ? rest === `i/${it.soon}` : it.end ? rest === '' : rest === it.to || rest.startsWith(it.to + '/'));
  const activeGroup = MENU.find(g => g.items.some(isActive))?.key;

  // Joriy sahifa joylashgan bo'lim doim ochiq turadi
  useEffect(() => { if (activeGroup && !open[activeGroup]) setOpen(o => ({ ...o, [activeGroup]: true })); }, [activeGroup]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { save('sbarOpen', open); }, [open]);
  // Menyu yopiq bo'lsa Dashboard to'liq kenglikda (uch ustunli) ko'rinadi
  useEffect(() => { document.documentElement.classList.toggle('sbar-off', !shown); return () => document.documentElement.classList.remove('sbar-off'); }, [shown]);

  return (
    <aside className={'sbar no-print' + (shown ? '' : ' closed') + (mobOpen ? ' mob' : '')} aria-label="Bo‘limlar">
      <nav>
        {MENU.map(g => {
          const items = g.items.filter(it => visible(it, d));
          if (!items.length) return null;
          const on = !!open[g.key], soonAll = items.every(it => it.soon);
          return (
            <div className={'sb-g' + (g.key === activeGroup ? ' cur' : '')} key={g.key}>
              <button className="sb-h" onClick={() => setOpen(o => ({ ...o, [g.key]: !o[g.key] }))} aria-expanded={on} title={g.title}>
                <span className="sb-i">{g.icon}</span><b>{g.title}</b>{soonAll && <em>tez orada</em>}<i className={on ? 'up' : ''}>▾</i>
              </button>
              {on && (
                <div className="sb-l">
                  {items.map(it => (
                    <NavLink key={it.to ?? it.soon} to={it.soon ? `${base}/i/${it.soon}` : it.to ? `${base}/${it.to}` : base} end={!!it.end} onClick={onNavigate}
                      className={() => 'sb-a' + (isActive(it) ? ' on' : '') + (it.soon ? ' soon' : '')} title={it.label + (it.soon ? ' — tez orada' : '')}>
                      <span className="sb-i">{it.icon}</span><span className="sb-t">{it.label}</span>
                      {it.prog && <small>{prog(it.prog)}</small>}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

/* Hali qurilmagan instrument sahifasi */
const SOON_TEXT = {
  moliya: 'Moliya instrumentlari (tannarx, moliyaviy reja, moliya modeli, cash flow, P&L) shu bo‘limda ochiladi.',
  marketing: 'Marketing strategik reja va kontent reja shu bo‘limda yuritiladi.',
  sotuv: 'CRM va sotuv skriptlari shu bo‘limda yuritiladi.',
  hr: 'HR instrumentlari: ORG model, xodimlar bazasi, motivatsiya tizimi, team building hamda har bir lavozim uchun pre-boarding, on-boarding, off-boarding va lavozim majburiyatlari.',
  product: 'Mahsulot instrumentlari biznes turidan (yo‘nalishdan) kelib chiqib shakllanadi.',
};
export function InstrumentSoon() {
  const { key } = useParams();
  const { diag } = useDiag();
  const f = findSoon(key);
  const ind = INDUSTRIES.find(i => i.k === ((diag.cjm || {}).ind || 'universal'));
  if (!f) return <section className="screen"><div className="wrap"><div className="card pad empty"><span className="em">🧭</span><h3>Bunday instrument topilmadi</h3></div></div></section>;
  return (
    <section className="screen"><div className="wrap">
      <div className="card pad empty">
        <span className="em">{f.item.icon}</span>
        <div style={{ color: 'var(--muted)', fontWeight: 800, fontSize: 12.5, textTransform: 'uppercase', letterSpacing: '.08em' }}>{f.group.title}</div>
        <h2 style={{ margin: '4px 0 10px' }}>{f.item.label}</h2>
        <p style={{ maxWidth: 560, margin: '0 auto 6px' }}>Bu instrument hali platformaga qo‘shilmagan. Shabloni tayyor bo‘lgach shu yerda ochiladi va shu biznes ma’lumotlari bilan ishlaydi.</p>
        <p style={{ maxWidth: 560, margin: '0 auto', color: 'var(--muted)', fontSize: 13.5 }}>{SOON_TEXT[f.group.key]}{f.group.key === 'product' && ind ? ` Shu biznes yo‘nalishi: ${ind.n}.` : ''}</p>
      </div>
    </div></section>
  );
}
