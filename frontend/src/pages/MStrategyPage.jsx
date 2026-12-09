import React, { useMemo, useState } from 'react';
import { useDiag } from './DiagLayout.jsx';
import { scoreOf } from '../lib/model.js';
import { questionsFor } from '../lib/tiers.js';

import { STAGES, ONLINE, OFFLINE, NONE, FIELDS, MONTHS, METHOD_INFO, cell, mkey, mostUsed, filled, copyMonth } from '../lib/mstrategy.js';

const FIELD_LIST = { on: ONLINE, off: OFFLINE };
const SHORT = { m: 'Usul', on: 'Online', off: 'Offline' };

/* Bitta katak: ochiladigan ro'yxat; ro'yxatda yo'q qiymat ham saqlanadi */
function Pick({ value, list, onChange, ro }) {
  if (ro) return <span className={value === NONE ? 'mu' : ''}>{value || ''}</span>;
  return (
    <select className={'ms-sel' + (value ? ' has' : '') + (value === NONE ? ' none' : '')} value={value || ''} onChange={e => onChange(e.target.value)} title={value || ''}>
      <option value="" />{list.map(x => <option key={x}>{x}</option>)}<option>{NONE}</option>
      {value && value !== NONE && !list.includes(value) && <option>{value}</option>}
    </select>
  );
}

export default function MStrategyPage() {
  const { diag, update, fullEdit } = useDiag();
  const ro = !fullEdit;
  const st = (diag.mkt || {}).strategy || {};
  const thisYear = new Date().getFullYear();
  const start = Number(st.start) || thisYear, years = Math.max(1, Math.min(5, Number(st.years) || 3));
  const yearList = Array.from({ length: years }, (_, i) => start + i);
  const cells = st.cells || {};
  const [year, setYear] = useState(() => (yearList.includes(thisYear) ? thisYear : start));
  const [tab, setTab] = useState('plan');
  const curMonth = new Date().getMonth();

  const put = patch => update({ mkt: { ...(diag.mkt || {}), strategy: { start, years, cells, ...patch } } });
  const setCell = (m, stage, f, v) => {
    const k = mkey(year, m), cur = cells[k] || {};
    put({ cells: { ...cells, [k]: { ...cur, [stage]: { ...(cur[stage] || {}), [f]: v } } } });
  };
  const scores = useMemo(() => {
    const c = diag.cjm || {}, qs = questionsFor(diag, 'cjm'), out = {};
    STAGES.forEach(s => { const r = scoreOf(qs.filter(q => q.block.id === s.block), c.ans || {}); if (r.answered) out[s.key] = r.pct; });
    return out;
  }, [diag.cjm]);
  const f = filled(cells, year);
  const copy = (from, onlyEmpty) => {
    if (!onlyEmpty && !window.confirm(`${MONTHS[from]} oyidagi tanlovlar ${year}-yilning boshqa barcha oylariga yozilsinmi? Mavjud tanlovlar almashtiriladi.`)) return;
    put({ cells: copyMonth(cells, year, from, onlyEmpty) });
  };
  const [src, setSrc] = useState(0);

  return (
    <section className="screen"><div className="wrap wide">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <h1 style={{ fontSize: 28, marginBottom: 4 }}>Marketing strategik reja</h1>
          <p style={{ color: 'var(--muted)' }}>Mijoz yo‘lining har bir bosqichi uchun har oyda qaysi marketing usuli, qaysi online va offline yo‘nalish ishlatilishi — {years} yillik reja.</p>
        </div>
        <button className="btn ghost sm no-print" onClick={() => window.print()}>🖨 Chop etish</button>
      </div>

      <div className="filters no-print" style={{ alignItems: 'center' }}>
        <button className={tab === 'plan' ? 'on' : ''} onClick={() => setTab('plan')}>Oylik jadval</button>
        <button className={tab === 'sum' ? 'on' : ''} onClick={() => setTab('sum')}>Eng ko‘p ishlatilgan</button>
        <button className={tab === 'info' ? 'on' : ''} onClick={() => setTab('info')}>Usullar ta’rifi</button>
        <span style={{ flex: 1 }} />
        {tab === 'plan' && yearList.map((y, i) => <button key={y} className={y === year ? 'on' : ''} onClick={() => setYear(y)}>{i + 1}-yil · {y}</button>)}
      </div>

      {tab === 'plan' && (
        <>
          {!ro && (
            <div className="card pad pf no-print" style={{ marginBottom: 12, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', fontSize: 13.5 }}>
              <span>Boshlanish yili</span>
              <input type="number" min="2020" max="2100" value={start} style={{ width: 90 }} onChange={e => { const v = Math.round(Number(e.target.value)); if (v >= 2020 && v <= 2100) { put({ start: v }); setYear(v); } }} />
              <span>Muddat</span>
              <select value={years} onChange={e => put({ years: Number(e.target.value) })}>{[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} yil</option>)}</select>
              <span style={{ width: 1, height: 24, background: 'var(--line)' }} />
              <span>Nusxalash:</span>
              <select value={src} onChange={e => setSrc(Number(e.target.value))}>{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}</select>
              <button className="btn ghost sm" onClick={() => copy(src, true)} title="Tanlangan oy tanlovlari faqat bo‘sh kataklarga yoziladi">→ bo‘sh oylarga</button>
              <button className="btn ghost sm" onClick={() => copy(src, false)}>→ barcha oylarga</button>
              <span style={{ marginLeft: 'auto', color: 'var(--muted)' }}>{year}-yil to‘ldirilgan: <b style={{ color: 'var(--ink)' }}>{Math.round(f.n / f.total * 100)}%</b></span>
            </div>
          )}
          <div className="card ms-wrap">
            <table className="ms">
              <thead>
                <tr><th className="st m1">Bosqich</th><th className="st m2" />{MONTHS.map((m, i) => <th key={m} className={year === thisYear && i === curMonth ? 'now' : ''}>{m}</th>)}<th className="ms-best">🏆 Yil bo‘yicha eng ko‘p</th></tr>
              </thead>
              <tbody>
                {STAGES.map(s => FIELDS.map(([fk], fi) => {
                  const list = fk === 'm' ? s.methods : FIELD_LIST[fk], best = mostUsed(cells, [year], s.key, fk);
                  return (
                    <tr key={s.key + fk} className={fi === 0 ? 'first' : ''}>
                      {fi === 0 && <td className="st m1" rowSpan={3}><span className={'cgoal g-' + s.cls}>{s.name}</span>
                        {scores[s.key] != null && <div className="ms-score" title="Dashboarddagi shu bosqichning diagnostika bali">diagnostika: <b style={{ color: scores[s.key] < 40 ? 'var(--red)' : scores[s.key] < 70 ? '#B87608' : 'var(--green)' }}>{String(scores[s.key]).replace('.', ',')}%</b></div>}</td>}
                      <td className="st m2">{SHORT[fk]}</td>
                      {MONTHS.map((_, m) => <td key={m} className={year === thisYear && m === curMonth ? 'now' : ''}><Pick value={cell(cells, year, m, s.key)[fk]} list={list} ro={ro} onChange={v => setCell(m, s.key, fk, v)} /></td>)}
                      <td className="ms-best">{best ? <><b>{best.value}</b> <small>×{best.count}</small></> : <span className="mu">—</span>}</td>
                    </tr>
                  );
                }))}
              </tbody>
            </table>
          </div>
          <p className="no-print" style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 10 }}>
            Har bir oyda bosqich uchun bitta asosiy marketing usuli va bittadan online / offline yo‘nalish tanlanadi; kerak bo‘lmasa — «{NONE}». «Diagnostika» — Dashboarddagi shu bosqich bali: bali past bosqichga kuchliroq usullar tanlash tavsiya etiladi. Joriy oy sariq bilan belgilangan.
          </p>
        </>
      )}

      {tab === 'sum' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="ctbl">
            <thead><tr><th>Bosqich</th><th />{yearList.map((y, i) => <th key={y}>{i + 1}-yil · {y}</th>)}<th>🎯 Umumiy</th></tr></thead>
            <tbody>
              {STAGES.map(s => FIELDS.map(([fk], fi) => (
                <tr key={s.key + fk} style={fi === 0 ? { borderTop: '2px solid #C9D3E6' } : undefined}>
                  <td>{fi === 0 ? <span className={'cgoal g-' + s.cls}>{s.name}</span> : ''}</td>
                  <td className="mu">{SHORT[fk]}</td>
                  {[...yearList.map(y => [y]), yearList].map((ys, i) => { const b = mostUsed(cells, ys, s.key, fk); return <td key={i}>{b ? <><b>{b.value}</b> <small className="mu">×{b.count}</small></> : <span className="mu">—</span>}</td>; })}
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'info' && (
        <div className="ms-info">
          {STAGES.map(s => (
            <div className="card pad" key={s.key} style={{ marginBottom: 14 }}>
              <h3 style={{ marginBottom: 10 }}><span className={'cgoal g-' + s.cls} style={{ fontSize: 13 }}>{s.name}</span></h3>
              {s.methods.map(m => <div className="ms-def" key={m}><b>{m}</b><span>{METHOD_INFO[m] || ''}</span></div>)}
            </div>
          ))}
        </div>
      )}
    </div></section>
  );
}
