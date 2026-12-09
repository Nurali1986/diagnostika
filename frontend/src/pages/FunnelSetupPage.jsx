import React, { useMemo, useState } from 'react';
import { useDiag } from './DiagLayout.jsx';
import { funnelCfg, GROUP_NAME, LEVELS } from '../lib/funnel.js';

export const Steps = ({ at, nav }) => {
  const S = [['profil', 'Kompaniya profili'], ['cjm', 'CJM va EJM diagnostika']];
  return (
    <div className="steps-hd">
      {S.map(([k, n], i) => <span key={k} className={i < at ? 'done' : i === at ? 'on' : ''} onClick={i < at ? () => nav(`../${k}`) : undefined}>{i + 1}. {n}{i < at ? ' ✓' : ''}</span>)}
    </div>
  );
};

const num = v => { const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
export const GOAL_MONTHS = 12;
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/* Kompaniya profili ichidagi blok: hozirgi oylik voronka raqamlari va 12 oylik maqsad.
   Har bir o'zgarish darhol saqlanadi (Dashboarddagi «✏️ Voronka raqamlari» va «🎯 Maqsad» bilan bir xil ma'lumot).
   onProfile — profildagi matnli maydonlar (mijozlar soni, o'rtacha chek, 12 oylik maqsad) shu raqamlardan yoziladi. */
export function FunnelGoalForm({ onProfile }) {
  const { diag, update } = useDiag();
  const cfg = useMemo(() => funnelCfg(diag.funnel), []); // eslint-disable-line react-hooks/exhaustive-deps
  const t0 = cfg.target || {};
  const [vals, setVals] = useState(() => Object.fromEntries(cfg.stages.map(s => [s.key, cfg.vals[s.key] || ''])));
  const sg0 = t0.students || {};
  const [prof, setProf] = useState({ students: cfg.students || '', price: cfg.price || '', capacity: cfg.capacity || '', churn: diag.funnel?.churn ?? '' });
  const [tg, setTg] = useState({ sgoal: sg0.input ?? '', sMode: sg0.mode === 'add' ? 'add' : 'total', months: t0.months || GOAL_MONTHS, level: t0.level || 'yaxshi' });
  const cur = num(vals.shartnoma) + num(vals.qayta) + num(vals.tavsiya);

  // Maqsad — o'quvchilar soni DARAJASI (o'rtacha nechta o'quvchi bo'lishi). Har bir qo'shimcha o'quvchi = qo'shimcha oylik to'lov.
  const calc = (p, g) => {
    const S0 = num(p.students), M = Math.max(1, Math.round(num(g.months)) || GOAL_MONTHS), ch = num(p.churn), cap = num(p.capacity), price = num(p.price);
    const inp = num(g.sgoal);
    const S1 = inp > 0 ? (g.sMode === 'add' ? S0 + inp : inp) : 0;
    const growth = S1 - S0;
    const keep = S1 > 0 && S0 > 0 && ch > 0 ? Math.ceil(S1 * ch / S0) : 0; // maqsad darajasini ushlab turish uchun oyiga yangi o'quvchi
    return { S0, S1, M, ch, cap, inp, growth, keep, extra: price > 0 && growth > 0 ? growth * price : 0, over: cap > 0 && S1 > cap ? S1 - cap : 0 };
  };

  const save = (v, p, g) => {
    const f = { ...(diag.funnel || {}), vals: { ...(diag.funnel?.vals || {}) } };
    cfg.stages.forEach(s => { f.vals[s.key] = Math.round(num(v[s.key])); });
    f.students = Math.round(num(p.students)); f.price = Math.round(num(p.price));
    f.capacity = Math.round(num(p.capacity)); f.churn = Math.round(num(p.churn));
    const c = calc(p, g);
    if (c.S1 > 0) f.target = { ...(diag.funnel?.target || {}), goal: Math.round(c.S1), goalType: 'monthly', months: c.M, level: g.level, locks: {}, rates: {}, mode: 'auto', confirmed: true,
      students: { mode: g.sMode, input: Math.round(c.inp), from: c.S0, to: c.S1, churn: c.ch, capacity: c.cap } };
    else if (f.target?.confirmed) delete f.target;
    update({ funnel: f });
    // Profildagi matnli maydonlar (hisobotlar uchun) shu raqamlardan yoziladi
    if (onProfile) onProfile({ clients: c.S0 ? fmt(c.S0) : '', check: num(p.price) ? fmt(num(p.price)) + ' so‘m' : '',
      goal: c.S1 > 0 ? `${c.M} oyda o‘rtacha o‘quvchilar sonini ${fmt(c.S0)} tadan ${fmt(c.S1)} taga yetkazish (${c.growth >= 0 ? '+' : ''}${fmt(c.growth)})` + (c.extra ? `, qo‘shimcha oylik tushum +${fmt(c.extra)} so‘m` : '') : '' });
  };
  const setV = (k, x) => { const n = { ...vals, [k]: x }; setVals(n); save(n, prof, tg); };
  const setP = (k, x) => { const n = { ...prof, [k]: x }; setProf(n); save(vals, n, tg); };
  const setT = patch => { const n = { ...tg, ...patch }; setTg(n); save(vals, prof, n); };
  const c = calc(prof, tg);
  const B = ({ children }) => <b style={{ color: 'var(--blue)' }}>{children}</b>;
  const warn = { marginTop: 10, borderColor: 'var(--amber)', background: 'var(--amber-l)', color: '#7A5200', fontSize: 13 };

  let lastGroup = null;
  return (
    <div className="two fs-wrap" style={{ alignItems: 'start' }}>
      <div className="fs-card">
        <h3 style={{ marginBottom: 2 }}>Hozirgi holat — o‘rtacha oy</h3>
        <p className="mu" style={{ fontSize: 13, marginBottom: 6 }}>O‘tgan oy (yoki o‘rtacha bir oy) bo‘yicha. Bilmasangiz — taxminiy son yozing yoki bo‘sh qoldiring.</p>
        {cfg.stages.map(s => {
          const head = s.group !== lastGroup ? <div className="fn-grp" key={'g' + s.group}>{GROUP_NAME[s.group]}</div> : null;
          lastGroup = s.group;
          return (
            <React.Fragment key={s.key}>
              {head}
              <label className="fs-row"><span>{s.icon} {cfg.labels[s.key]}</span>
                <input type="number" min="0" inputMode="numeric" placeholder="0" value={vals[s.key]} onChange={e => setV(s.key, e.target.value)} /></label>
            </React.Fragment>
          );
        })}
        <div className="fn-grp">Kompaniya</div>
        <label className="fs-row"><span>O‘rtacha chek / oylik to‘lov, so‘m</span><input type="number" min="0" placeholder="0" value={prof.price} onChange={e => setP('price', e.target.value)} /></label>
        <p className="mu" style={{ fontSize: 12.5, marginTop: 8 }}>Voronka natijasi: <b style={{ color: 'var(--ink)' }}>{fmt(cur)}</b> ta (shartnoma + qayta sotuv + tavsiya).</p>
      </div>

      <div className="fs-card fs-goal">
        <h3 style={{ marginBottom: 2 }}>O‘quvchilar va 12 oylik maqsad</h3>
        <p className="mu" style={{ fontSize: 13, marginBottom: 6 }}>Maqsad — o‘rtacha nechta o‘quvchi bo‘lishi. Dashboarddagi «Maqsad» voronkasi shu darajani ushlab turadigan tizimni ko‘rsatadi.</p>
        <label className="fs-row"><span>Hozirgi o‘quvchilar soni</span><input type="number" min="0" placeholder="0" value={prof.students} onChange={e => setP('students', e.target.value)} /></label>
        <label className="fs-row"><span>O‘quvchi sig‘imi (eng ko‘pi bilan nechta o‘quvchi sig‘adi)</span><input type="number" min="0" placeholder="0" value={prof.capacity} onChange={e => setP('capacity', e.target.value)} /></label>
        <label className="fs-row"><span>Har oyda o‘rtacha nechta o‘quvchi ketib qoladi</span><input type="number" min="0" placeholder="0" value={prof.churn} onChange={e => setP('churn', e.target.value)} /></label>
        {c.S0 > 0 && c.ch > 0 && <p className="mu" style={{ fontSize: 12, margin: '0 0 4px' }}>Bu oyiga {String(Math.round(c.ch / c.S0 * 1000) / 10).replace('.', ',')}% ketish: {fmt(c.S0)} talik o‘rtachani ushlab turish uchun har oy ≈ {fmt(c.ch)} ta yangi o‘quvchi kelyapti.</p>}

        <div className="fn-grp">Maqsad</div>
        <div className="tg-seg" style={{ margin: '4px 0 8px', width: 'fit-content' }}>
          <button type="button" className={tg.sMode === 'total' ? 'on' : ''} onClick={() => setT({ sMode: 'total' })}>Jami shuncha bo‘lsin</button>
          <button type="button" className={tg.sMode === 'add' ? 'on' : ''} onClick={() => setT({ sMode: 'add' })}>Shuncha qo‘shilsin</button>
        </div>
        <label className="fs-row big"><span>{tg.sMode === 'add' ? 'Qo‘shimcha nechta o‘quvchi?' : `${c.M} oydan keyin jami nechta o‘quvchi?`}</span>
          <input type="number" min="0" placeholder={c.S0 ? String(tg.sMode === 'add' ? c.S0 : c.S0 * 2) : '0'} value={tg.sgoal} onChange={e => setT({ sgoal: e.target.value })} /></label>
        <label className="fs-row"><span>Erishish muddati, oy</span><input type="number" min="1" max="60" value={tg.months} onChange={e => setT({ months: e.target.value })} /></label>
        <div className="fs-row"><span>Konversiya darajasi</span>
          <div className="tg-seg">{LEVELS.map(l => <button key={l.key} type="button" className={tg.level === l.key ? 'on' : ''} onClick={() => setT({ level: l.key })}>{l.label}</button>)}</div>
        </div>

        {c.S1 > 0 && (
          <div className="fs-res">
            <div className="fs-path"><span>Hozir<b>{fmt(c.S0)}</b></span><i>→</i><span>{c.M} oydan keyin<b>{fmt(c.S1)}</b></span><span className={c.growth > 0 ? 'up' : 'dn'}>{c.growth >= 0 ? '+' : ''}{fmt(c.growth)}</span></div>
            {c.growth > 0 && (c.extra ? <p>Qo‘shimcha oylik tushum: <B>+{fmt(c.extra)} so‘m</B> ({fmt(c.growth)} o‘quvchi × {fmt(num(prof.price))} so‘m).</p>
              : <p className="mu" style={{ fontSize: 12 }}>O‘rtacha chek (oylik to‘lov) kiritilsa, qo‘shimcha tushum ham hisoblanadi.</p>)}
            {c.keep > 0 && c.growth > 0 && <p className="mu" style={{ fontSize: 12.5 }}>{fmt(c.S1)} talik o‘rtachani ushlab turish uchun har oy ≈ {fmt(c.keep)} ta yangi o‘quvchi kerak bo‘ladi (hozirgi {String(Math.round(c.ch / c.S0 * 1000) / 10).replace('.', ',')}% ketish bilan).</p>}
          </div>
        )}
        {c.over > 0 && <div className="note" style={warn}>⚠️ Maqsad o‘quvchi sig‘imidan <b>{fmt(c.over)}</b> ta ko‘p (sig‘im {fmt(c.cap)} ta, maqsad {fmt(c.S1)} ta). Yo sig‘imni oshirish (yangi xona, filial, smena) rejalashtiring, yo maqsadni {fmt(c.cap)} tagacha tushiring.</div>}
        {c.S1 > 0 && c.growth <= 0 && <div className="note" style={warn}>⚠️ Maqsad hozirgi o‘quvchilar sonidan ({fmt(c.S0)} ta) katta emas.{tg.sMode === 'total' ? ' Qo‘shimcha son nazarda tutilgan bo‘lsa — «Shuncha qo‘shilsin»ni tanlang.' : ''}</div>}
        {!c.S0 && num(tg.sgoal) > 0 && <div className="note" style={warn}>⚠️ Hozirgi o‘quvchilar sonini kiriting — hisob shundan boshlanadi.</div>}
      </div>
    </div>
  );
}
