import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useDiag } from './DiagLayout.jsx';
import {
  periods, targetOf, buildSsp, defaultRows, withAuto, isAuto, planOf, dayPlan, sumFact, hasFact, pctOf, planToDate,
  fmtN, fmtPct, fmtDay, today, parse, DEPTS,
} from '../lib/ssp.js';

const WD = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
const Err = ({ children }) => (children ? <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{children}</div> : null);
// Tor katakka sig'ishi uchun: 2 800 000 → 2,8M
const compact = n => {
  const a = Math.abs(n);
  if (a >= 1e9) return (n / 1e9).toFixed(1).replace('.', ',') + ' mlrd';
  if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace('.', ',') + 'M';
  if (a >= 1e4) return Math.round(n / 1e3) + 'K';
  return fmtN(n);
};
const pctCls = p => (p == null ? '' : p >= 1 ? 'ok' : p >= 0.7 ? 'mid' : 'low');
const numIn = v => { const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };

/* Bitta fakt katagi: yozilganda lokal, fokus chiqqanda serverga saqlanadi */
function FactCell({ value, money, onSave }) {
  const [draft, setDraft] = useState(null);
  const shown = draft !== null ? draft : value == null ? '' : money ? compact(value) : fmtN(value);
  return (
    <input className={'ssp-in' + (value != null ? ' has' : '')} inputMode="decimal" value={shown}
      onFocus={e => { setDraft(value == null ? '' : String(value)); requestAnimationFrame(() => e.target.select()); }}
      onChange={e => setDraft(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { setDraft(null); e.target.blur(); } }}
      onBlur={() => {
        if (draft === null) return;
        const v = draft.trim() === '' ? null : numIn(draft);
        setDraft(null);
        if (draft.trim() !== '' && v === null) return; // tushunarsiz qiymat — o'zgartirmaymiz
        if (v !== value) onSave(v);
      }} />
  );
}

/* ---------- Bir oylik jadval: kunma-kun Reja / Fakt ---------- */
function MonthGrid({ ssp, period, facts, canFact, onFact }) {
  const now = today();
  const depts = [...new Set(ssp.rows.map(r => r.dept))];
  return (
    <div className="card ssp-wrap">
      <table className="ssp">
        <thead>
          <tr>
            <th className="st c1" rowSpan={2}>Bo‘lim</th><th className="st c2" rowSpan={2}>Ko‘rsatkich</th><th className="st c3" rowSpan={2} />
            {period.weeks.map((w, i) => <th key={i} colSpan={w.length} className="wk">Hafta {i + 1}</th>)}
            <th rowSpan={2} className="sum">Jami</th><th rowSpan={2} className="sum">Bajarilish</th>
          </tr>
          <tr>
            {period.days.map(d => { const wd = parse(d).getDay(); return <th key={d} className={'dy' + (d === now ? ' now' : '') + (wd === 0 || wd === 6 ? ' off' : '')} title={fmtDay(d)}>{Number(d.slice(8))}<small>{WD[wd]}</small></th>; })}
          </tr>
        </thead>
        <tbody>
          {depts.map(dept => ssp.rows.filter(r => r.dept === dept).map((row, ri, arr) => {
            const dp = dayPlan(row, period), plan = planOf(row, period.i), fact = sumFact(facts, row.id, period.days), any = hasFact(facts, row.id, period.days);
            const auto = isAuto(row), p = any ? pctOf(fact, plan) : null;
            const f = row.money ? compact : fmtN;
            return (
              <React.Fragment key={row.id}>
                <tr className={'pl' + (ri === 0 ? ' first' : '')}>
                  {ri === 0 && <td className="st c1 dept" rowSpan={arr.length * 2}>{dept}</td>}
                  <td className="st c2 nm" rowSpan={2} title={row.name}>{row.name}</td>
                  <td className="st c3">Reja</td>
                  {period.days.map(d => <td key={d} className={d === now ? 'now' : ''}>{dp ? f(dp) : ''}</td>)}
                  <td className="sum">{row.money ? compact(plan) : fmtN(plan)}</td>
                  <td className={'sum pc ' + pctCls(p)} rowSpan={2}>{fmtPct(p)}</td>
                </tr>
                <tr className="fc">
                  <td className="st c3">Fakt</td>
                  {period.days.map(d => {
                    const v = facts[row.id]?.[d];
                    return <td key={d} className={d === now ? 'now' : ''}>
                      {canFact && !auto ? <FactCell value={v ?? null} money={row.money} onSave={val => onFact(row.id, d, val)} /> : v != null ? <b>{f(v)}</b> : ''}
                    </td>;
                  })}
                  <td className="sum"><b>{any ? (row.money ? compact(fact) : fmtN(fact)) : '—'}</b></td>
                </tr>
              </React.Fragment>
            );
          }))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Umumiy ko'rinish: oyma-oy Reja / Fakt / % ---------- */
function Summary({ ssp, ps, facts }) {
  const now = today();
  const allDays = ps.flatMap(p => p.days);
  const cur = ps.find(p => p.from <= now && now <= p.to);
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <table className="ssp-sum">
        <thead>
          <tr><th rowSpan={2}>Bo‘lim</th><th rowSpan={2}>Ko‘rsatkich</th>
            {ps.map(p => <th key={p.i} colSpan={3} className={'grp' + (p === cur ? ' cur' : '')}>{p.i + 1}-oy · {p.name}</th>)}
            <th colSpan={3} className="grp">Jami {ssp.months} oy</th>{cur && <th rowSpan={2} title="Joriy oyda bugungi kungacha bo‘lishi kerak bo‘lgan rejaga nisbatan">Grafikka nisbatan</th>}</tr>
          <tr>{[...ps, null].map((p, i) => <React.Fragment key={i}><th>Reja</th><th>Fakt</th><th>%</th></React.Fragment>)}</tr>
        </thead>
        <tbody>
          {ssp.rows.map((row, ri) => {
            const f = row.money ? compact : fmtN;
            const total = ps.reduce((a, p) => a + planOf(row, p.i), 0), tf = sumFact(facts, row.id, allDays), tAny = hasFact(facts, row.id, allDays);
            const first = ri === 0 || ssp.rows[ri - 1].dept !== row.dept;
            const pace = cur && hasFact(facts, row.id, cur.days) ? pctOf(sumFact(facts, row.id, cur.days), planToDate(row, cur, now)) : null;
            return (
              <tr key={row.id} className={first ? 'first' : ''}>
                <td className="dept">{first ? row.dept : ''}</td><td>{row.name}</td>
                {ps.map(p => {
                  const plan = planOf(row, p.i), fact = sumFact(facts, row.id, p.days), any = hasFact(facts, row.id, p.days), pc = any ? pctOf(fact, plan) : null;
                  return <React.Fragment key={p.i}><td className="n">{f(plan)}</td><td className="n"><b>{any ? f(fact) : '—'}</b></td><td className={'n pc ' + pctCls(pc)}>{fmtPct(pc)}</td></React.Fragment>;
                })}
                <td className="n">{f(total)}</td><td className="n"><b>{tAny ? f(tf) : '—'}</b></td><td className={'n pc ' + pctCls(tAny ? pctOf(tf, total) : null)}>{fmtPct(tAny ? pctOf(tf, total) : null)}</td>
                {cur && <td className={'n pc ' + pctCls(pace)}>{pace == null ? '—' : pace >= 1 ? '▲ ' + fmtPct(pace) : '▼ ' + fmtPct(pace)}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Rejani tahrirlash ---------- */
function PlanEditor({ ssp, ps, onChange, onRebuild, onDelete }) {
  const [nw, setNw] = useState({ dept: 'Marketing', name: '' });
  const setRow = (id, patch) => onChange({ ...ssp, rows: ssp.rows.map(r => (r.id === id ? { ...r, ...patch } : r)) });
  const setPlan = (row, m, v) => { const plan = [...(row.plan || [])]; plan[m] = numIn(v) ?? 0; setRow(row.id, { plan }); };
  const depts = [...new Set([...DEPTS, ...ssp.rows.map(r => r.dept)])];
  const add = () => {
    if (!nw.name.trim()) return;
    const rows = [...ssp.rows], at = rows.map(r => r.dept).lastIndexOf(nw.dept);
    rows.splice(at < 0 ? rows.length : at + 1, 0, { id: 'c' + Date.now().toString(36), key: null, dept: nw.dept, name: nw.name.trim(), plan: Array(ssp.months).fill(0) });
    onChange({ ...ssp, rows }); setNw({ ...nw, name: '' });
  };
  return (
    <div className="card pad pf" style={{ marginBottom: 18 }}>
      <h3 style={{ marginBottom: 4 }}>Oylik rejani tahrirlash</h3>
      <p style={{ color: 'var(--muted)', fontSize: 13.5, marginBottom: 12 }}>Reja «Taklif etilayotgan tizim» sonlaridan avtomatik to‘ldirilgan: hozirgi holatdan maqsadga {ssp.months} oyda teng qadamlar bilan. Kerak bo‘lsa sonlarni qo‘lda o‘zgartiring — kunlik reja oy rejasini kunlarga teng bo‘lish orqali chiqadi.</p>
      <div style={{ overflowX: 'auto' }}>
        <table>
          <thead><tr><th>Bo‘lim</th><th>Ko‘rsatkich</th>{ps.map(p => <th key={p.i} style={{ textAlign: 'right' }}>{p.i + 1}-oy · {p.name}</th>)}<th /></tr></thead>
          <tbody>
            {ssp.rows.map(row => (
              <tr key={row.id}>
                <td>{row.dept}</td>
                <td><input value={row.name} onChange={e => setRow(row.id, { name: e.target.value })} style={{ minWidth: 220, width: '100%' }} /></td>
                {ps.map(p => <td key={p.i} style={{ textAlign: 'right' }}>{isAuto(row) ? <span title="Avtomatik hisoblanadi">{fmtN(planOf(row, p.i))}</span>
                  : <input type="number" min="0" value={row.plan?.[p.i] ?? 0} onChange={e => setPlan(row, p.i, e.target.value)} style={{ width: 130, textAlign: 'right' }} />}</td>)}
                <td style={{ textAlign: 'right' }}>{!row.key && <button className="btn ghost sm" title="Qatorni o‘chirish" onClick={() => window.confirm(`«${row.name}» qatori o‘chirilsinmi?`) && onChange({ ...ssp, rows: ssp.rows.filter(r => r.id !== row.id) })}>🗑</button>}</td>
              </tr>
            ))}
            <tr style={{ background: 'var(--gray-l)' }}>
              <td><select value={nw.dept} onChange={e => setNw({ ...nw, dept: e.target.value })}>{depts.map(d => <option key={d}>{d}</option>)}<option value="HR">HR</option><option value="Product">Product</option></select></td>
              <td colSpan={ps.length + 1}><input value={nw.name} placeholder="Yangi ko‘rsatkich, masalan: Ekskursiyaga kelganlar" onChange={e => setNw({ ...nw, name: e.target.value })} onKeyDown={e => e.key === 'Enter' && add()} style={{ width: '100%' }} /></td>
              <td style={{ textAlign: 'right' }}><button className="btn sm" disabled={!nw.name.trim()} onClick={add}>+ Qo‘shish</button></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button className="btn ghost sm" onClick={onRebuild} title="Voronka yoki maqsad o‘zgargan bo‘lsa">↻ Rejani maqsaddan qayta hisoblash</button>
        <button className="btn ghost sm" onClick={onDelete}>✕ SSP jadvalini o‘chirish</button>
      </div>
    </div>
  );
}

export default function SspPage() {
  const { id } = useParams();
  const { diag, update, benchAll, fullEdit, access } = useDiag();
  const ssp = diag.ssp && Array.isArray(diag.ssp.rows) && diag.ssp.rows.length ? diag.ssp : null;
  const { cfg, T, target } = useMemo(() => targetOf(diag, benchAll), [diag.funnel, diag.cjm, diag.ejm, benchAll]); // eslint-disable-line react-hooks/exhaustive-deps
  const [raw, setRaw] = useState(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('sum');
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ start: (diag.contract || {}).date || today(), months: T.months || 3 });

  useEffect(() => {
    api.sspFacts(id).then(list => { const m = {}; list.forEach(r => { (m[r.row_id] ||= {})[r.day] = r.value; }); setRaw(m); }).catch(e => setErr(e.message));
  }, [id]);

  const ps = useMemo(() => (ssp ? periods(ssp.start, ssp.months) : []), [ssp?.start, ssp?.months]); // eslint-disable-line react-hooks/exhaustive-deps
  const facts = useMemo(() => (ssp && raw ? withAuto(ssp.rows, raw) : {}), [ssp, raw]);
  // Sahifa ochilganda joriy oy ko'rsatiladi
  useEffect(() => { const now = today(), c = ps.find(p => p.from <= now && now <= p.to); if (c && raw && tab === 'sum' && Object.keys(raw).length) setTab(c.i); }, [raw === null, ps.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const onFact = (row, day, value) => {
    setRaw(m => { const r = { ...(m[row] || {}) }; if (value == null) delete r[day]; else r[day] = value; return { ...m, [row]: r }; });
    api.putSspFact(id, { row, day, value }).then(() => setErr('')).catch(e => setErr('Saqlanmadi: ' + e.message));
  };
  const create = () => update({ ssp: buildSsp(cfg, T, form.start, Math.max(1, Math.min(12, Math.round(Number(form.months)) || 3))) }, { immediate: true });
  const rebuild = () => {
    if (!window.confirm('Barcha oylik reja sonlari maqsaddan qayta hisoblansinmi? Qo‘lda kiritilgan reja o‘zgarishlari yo‘qoladi (fakt va qo‘shimcha qatorlar saqlanadi).')) return;
    const fresh = defaultRows(cfg, T, ssp.months);
    update({ ssp: { ...ssp, rows: [...fresh.map(f => ({ ...f, name: ssp.rows.find(r => r.id === f.id)?.name || f.name })), ...ssp.rows.filter(r => !r.key)] } });
  };

  if (!ssp) return (
    <section className="screen"><div className="wrap">
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>SSP jadvali</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Diagnostikadan keyingi birinchi ish: «Taklif etilayotgan tizim»ga erishish uchun har bir ko‘rsatkich bo‘yicha kunma-kun reja tuziladi va fakt bilan solishtirib boriladi.</p>
      {fullEdit ? (
        <div className="card pad">
          <h3 style={{ marginBottom: 10 }}>SSP jadvalini tuzish</h3>
          {!target.confirmed && <div className="note">Maqsad hali kiritilmagan — reja taxminiy maqsad (hozirgi sotuv × {String(target.mult).replace('.', ',')}) bo‘yicha tuziladi. Aniq maqsadni Dashboarddagi «🎯 Maqsad» tugmasi orqali kiriting.</div>}
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="fld" style={{ width: 190 }}><label>Boshlanish sanasi</label><input type="date" value={form.start} onChange={e => setForm({ ...form, start: e.target.value })} /></div>
            <div className="fld" style={{ width: 170 }}><label>Muddat, oy</label><input type="number" min="1" max="12" value={form.months} onChange={e => setForm({ ...form, months: e.target.value })} /></div>
            <button className="btn" style={{ marginBottom: 10 }} disabled={!form.start} onClick={create}>{form.months} oylik SSP jadvalini tuzish</button>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>Hozir jami sotuv: <b>{fmtN(T.curTotal)}</b> / oy → maqsad: <b>{fmtN(T.total)}</b> / oy. Ko‘rsatkichlar voronka bosqichlaridan olinadi; keyin o‘zingiz qo‘shishingiz va o‘zgartirishingiz mumkin.</p>
        </div>
      ) : <div className="card pad empty"><span className="em">📅</span><h3>SSP jadvali hali tuzilmagan</h3><p style={{ marginTop: 8 }}>Jadvalni rahbar yoki Project manager tuzadi.</p></div>}
    </div></section>
  );

  const period = typeof tab === 'number' ? ps[tab] : null;
  return (
    <section className="screen"><div className="wrap wide">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 style={{ fontSize: 28, marginBottom: 4 }}>SSP jadvali</h1>
          <p style={{ color: 'var(--muted)' }}>{fmtDay(ssp.start)} – {fmtDay(ps[ps.length - 1].to)} {ps[ps.length - 1].to.slice(0, 4)} · {ssp.months} oy · jami sotuv {fmtN(T.curTotal)} → {fmtN(T.total)} / oy</p>
        </div>
        {fullEdit && <button className="btn ghost sm no-print" onClick={() => setEdit(!edit)}>{edit ? '✓ Tahrirlashni yopish' : '✏️ Rejani tahrirlash'}</button>}
        <button className="btn ghost sm no-print" onClick={() => window.print()}>🖨 Chop etish</button>
      </div>
      <Err>{err}</Err>
      {edit && fullEdit && <PlanEditor ssp={ssp} ps={ps} onChange={s => update({ ssp: s })} onRebuild={rebuild}
        onDelete={() => window.confirm('SSP jadvali tuzilishi o‘chirilsinmi? Kiritilgan faktlar bazada qoladi, lekin jadval qayta tuzilmaguncha ko‘rinmaydi.') && (update({ ssp: {} }, { immediate: true }), setEdit(false))} />}

      <div className="filters no-print">
        <button className={tab === 'sum' ? 'on' : ''} onClick={() => setTab('sum')}>Umumiy</button>
        {ps.map(p => <button key={p.i} className={tab === p.i ? 'on' : ''} onClick={() => setTab(p.i)}>{p.i + 1}-oy · {p.name}</button>)}
      </div>
      {raw === null ? <div className="card pad empty">Yuklanmoqda…</div>
        : period ? <MonthGrid ssp={ssp} period={period} facts={facts} canFact={access.edit} onFact={onFact} />
          : <Summary ssp={ssp} ps={ps} facts={facts} />}
      <p className="no-print" style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 10 }}>
        {period ? (access.edit ? 'Fakt qatoriga har kungi haqiqiy sonni yozing — Enter yoki boshqa katakka o‘tganda saqlanadi. «Jami sotuv» va «Foyda» avtomatik hisoblanadi.' : 'Faktni kiritish uchun o‘zgartirish huquqi kerak.')
          : 'Bajarilish = fakt / reja. Yashil — 100% va undan yuqori, sariq — 70–99%, qizil — 70% dan past. «Grafikka nisbatan» — joriy oyda bugungi kungacha bo‘lishi kerak bo‘lgan rejaga nisbatan.'}
      </p>
    </div></section>
  );
}
