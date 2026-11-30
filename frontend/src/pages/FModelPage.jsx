import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { FinInputs } from './TannarxPage.jsx';
import { EMPTY, fmt, fmtAxis, niceScale } from '../lib/tannarx.js';
import { calcModel, withIds, salesOf, hasPlan, growRow, GROUPS, MODEL_DEFAULT } from '../lib/fmodel.js';

const pct = v => (v == null || !Number.isFinite(v) ? '—' : (Math.round(v * 1000) / 10).toString().replace('.', ',') + '%');
const mln = v => (Math.abs(v) >= 1e6 ? (Math.round(v / 1e5) / 10).toString().replace('.', ',') + ' mln' : fmt(v));
const neg = v => (v < 0 ? { color: 'var(--red)' } : undefined);

/* ---------- Savdo rejasi (oyma-oy sotuv soni) ---------- */
function SalesPlan({ r, model, put, ro, year, setYear }) {
  const [tool, setTool] = useState({});
  const months = r.months, from = year * 12, cols = r.rows.slice(from, from + 12);
  const setCell = (it, i, v) => {
    const row = Array.from({ length: months }, (_, k) => salesOf(model, it, k));
    row[i] = v === '' ? 0 : Math.max(0, Number(v) || 0);
    put({ sales: { ...(model.sales || {}), [it.id]: row } });
  };
  const fill = it => {
    const t = tool[it.id] || {};
    put({ sales: { ...(model.sales || {}), [it.id]: growRow(t.start ?? (Number(it.cap) || 0), t.g ?? 10, Number(it.cap) || 0, months) } });
  };
  const reset = it => { const s = { ...(model.sales || {}) }; delete s[it.id]; put({ sales: s }); };
  return (
    <div className="card pad pf" style={{ marginBottom: 18 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
        <h3 style={{ flex: 1 }}>Savdo rejasi — oyiga sotuv soni</h3>
        <div className="filters" style={{ margin: 0 }}>{r.years.map(y => <button key={y.y} className={year === y.y ? 'on' : ''} onClick={() => setYear(y.y)}>{y.y + 1}-yil</button>)}</div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="fm-sales">
          <thead><tr><th>Mahsulot / xizmat</th>{cols.map(c => <th key={c.i}>{c.name.slice(0, 3)}<small>{c.year}</small></th>)}<th>Yil jami</th></tr></thead>
          <tbody>
            {r.items.map(it => {
              const total = cols.reduce((s, c) => s + salesOf(model, it, c.i), 0), planned = hasPlan(model, it);
              return (
                <React.Fragment key={it.id}>
                  <tr>
                    <td><b>{it.name || 'Nomsiz'}</b><div className="mu" style={{ fontSize: 11.5 }}>{fmt(Number(it.price) || 0)} so‘m · sig‘im {fmt(Number(it.cap) || 0)}{!planned && ' · reja kiritilmagan (sig‘im bo‘yicha)'}</div></td>
                    {cols.map(c => <td key={c.i}>{ro ? fmt(salesOf(model, it, c.i)) : <input type="number" min="0" className={planned ? '' : 'auto'} value={salesOf(model, it, c.i)} onChange={e => setCell(it, c.i, e.target.value)} />}</td>)}
                    <td className="r"><b>{fmt(total)}</b></td>
                  </tr>
                  {!ro && (
                    <tr className="fm-tool"><td colSpan={cols.length + 2}>
                      Avtomatik to‘ldirish: 1-oyda <input type="number" min="0" value={tool[it.id]?.start ?? (Number(it.cap) || 0)} onChange={e => setTool({ ...tool, [it.id]: { ...tool[it.id], start: e.target.value } })} /> ta,
                      har oy <input type="number" step="1" value={tool[it.id]?.g ?? 10} onChange={e => setTool({ ...tool, [it.id]: { ...tool[it.id], g: e.target.value } })} />% o‘sish{Number(it.cap) > 0 ? `, sig‘imdan (${fmt(Number(it.cap))}) oshmaydi` : ''}
                      <button className="btn ghost sm" onClick={() => fill(it)}>Butun {months} oyga qo‘llash</button>
                      {planned && <button className="btn ghost sm" onClick={() => reset(it)} title="Rejani o‘chirib, sig‘im bo‘yicha hisoblash">↺ Sig‘im bo‘yicha</button>}
                    </td></tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- Oylik moliyaviy model jadvali ---------- */
function ModelTable({ r, year, setYear }) {
  const cols = r.rows.slice(year * 12, year * 12 + 12), Y = r.years[year];
  const line = (label, get, opts = {}) => (
    <tr className={opts.cls || ''}>
      <td>{label}</td>
      {cols.map(c => { const v = get(c); return <td key={c.i} style={opts.signed ? neg(v) : undefined}>{opts.fmt ? opts.fmt(v) : mln(v)}</td>; })}
      <td className="tot" style={opts.signed ? neg(opts.y ? opts.y(Y) : get(Y)) : undefined}>{opts.fmt ? opts.fmt(opts.y ? opts.y(Y) : get(Y)) : mln(opts.y ? opts.y(Y) : get(Y))}</td>
    </tr>
  );
  return (
    <>
      <div className="filters">{r.years.map(y => <button key={y.y} className={year === y.y ? 'on' : ''} onClick={() => setYear(y.y)}>{y.y + 1}-yil</button>)}</div>
      <div className="card fm-wrap">
        <table className="fm">
          <thead><tr><th>Ko‘rsatkich</th>{cols.map(c => <th key={c.i}>{c.name}<small>{c.year}</small></th>)}<th className="tot">{year + 1}-yil</th></tr></thead>
          <tbody>
            {line('Daromad', c => c.revenue, { cls: 'h' })}
            {r.items.map((it, k) => line(<span className="mu">· {it.name || 'Nomsiz'}</span>, c => (c.per ? c.per[k].rev : 0), { y: () => cols.reduce((s, c) => s + c.per[k].rev, 0) }))}
            {line('Xarajatlar', c => c.expenses, { cls: 'h' })}
            {line(<span className="mu">· O‘zgarmas</span>, c => c.fixed)}
            {line(<span className="mu">· O‘zgaruvchan</span>, c => c.variable)}
            {line('Foyda (soliqqacha)', c => c.profit, { signed: true })}
            {line(<span className="mu">· Foyda solig‘i</span>, c => c.tax)}
            {line('Sof foyda', c => c.net, { cls: 'h', signed: true })}
            {line('ROS (sotuv rentabelligi)', c => c.ros, { fmt: pct })}
            {line('Marjinal daromad', c => c.margin)}
            {line('Marjinal daromad, %', c => c.marginPct, { fmt: pct })}
            {line('Investitsiya qoplanishi (kumulyativ)', c => c.cum, { cls: 'h', signed: true, y: () => cols[cols.length - 1].cum })}
            {line('Investor ulushi', c => c.investor)}
            {line('Investor qoplanishi (kumulyativ)', c => c.icum, { signed: true, y: () => cols[cols.length - 1].icum })}
          </tbody>
        </table>
      </div>
      <p className="mu" style={{ fontSize: 12.5, marginTop: 8 }}>Summalar million so‘mda. Qizil — manfiy qiymat. «Investitsiya qoplanishi» noldan oshgan oy — investitsiya to‘liq qaytgan oy.</p>
    </>
  );
}

/* ---------- Natijalar ---------- */
function Results({ r, d, model }) {
  const T = r.total, groups = {};
  (d.once || []).forEach(o => { const g = o.group || 'Boshqa'; const v = (Number(o.qty) || 0) * (Number(o.price) || 0); if (v || o.name) (groups[g] ||= []).push({ ...o, v }); });
  const order = [...GROUPS.filter(g => groups[g]), ...Object.keys(groups).filter(g => !GROUPS.includes(g))];
  return (
    <>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', marginBottom: 18 }}>
        <div className="kpi"><div className="lb">Investitsiya</div><div className="vl" style={{ fontSize: 22 }}>{fmt(r.inv)}</div><div className="sb">so‘m</div></div>
        <div className="kpi"><div className="lb">Qoplanish muddati (PP)</div><div className="vl" style={{ fontSize: 22, color: r.payback ? 'inherit' : 'var(--red)' }}>{r.inv <= 0 ? '—' : r.payback ? `${r.payback} oy` : 'Qoplanmaydi'}</div><div className="sb">{r.months} oy ichida</div></div>
        <div className="kpi"><div className="lb">Investorga qaytish</div><div className="vl" style={{ fontSize: 22 }}>{r.inv <= 0 || !(model.investorShare > 0) ? '—' : r.ipayback ? `${r.ipayback} oy` : 'Qaytmaydi'}</div><div className="sb">ulushi {model.investorShare}%</div></div>
        <div className="kpi"><div className="lb">Sof foyda ({r.months} oy)</div><div className="vl" style={{ fontSize: 22, ...neg(T.net) }}>{mln(T.net)}</div><div className="sb">ROS {pct(T.ros)}</div></div>
        <div className="kpi"><div className="lb">ROI ({r.months} oy)</div><div className="vl" style={{ fontSize: 22, ...neg(T.roi ?? 0) }}>{T.roi == null ? '—' : pct(T.roi)}</div><div className="sb">(sof foyda − investitsiya) / investitsiya</div></div>
      </div>

      <div className="two" style={{ alignItems: 'start' }}>
        <div>
          <h3 style={{ margin: '0 0 10px' }}>Loyihaning moliyaviy natijalari</h3>
          <div className="card" style={{ overflowX: 'auto', marginBottom: 18 }}><table className="tn-tbl">
            <thead><tr><th>Ko‘rsatkich</th>{r.years.map(y => <th key={y.y}>{y.y + 1}-yil</th>)}<th>Jami</th></tr></thead>
            <tbody>
              {[['Daromad', 'revenue', mln], ['Sof foyda', 'net', mln], ['ROI', 'roi', pct], ['Marjinal daromad, %', 'marginPct', pct], ['ROS', 'ros', pct], ['Sotuvlar soni', 'units', fmt]].map(([l, k, f]) => (
                <tr key={k}><td>{l}</td>{[...r.years, T].map((y, i) => <td key={i} style={k === 'net' || k === 'roi' ? neg(y[k] ?? 0) : undefined}>{y[k] == null ? '—' : f(y[k])}</td>)}</tr>))}
            </tbody>
          </table></div>
        </div>
        <div>
          <h3 style={{ margin: '0 0 10px' }}>Investitsiya tafsilotlari</h3>
          <div className="card" style={{ marginBottom: 18 }}><table className="tn-tbl">
            <tbody>
              {order.length === 0 && <tr><td className="mu">Investitsiya kiritilmagan.</td><td /></tr>}
              {order.map(g => (
                <React.Fragment key={g}>
                  <tr className="tot"><td>{g}</td><td>{fmt(groups[g].reduce((s, x) => s + x.v, 0))}</td></tr>
                  {groups[g].map((x, i) => <tr key={i}><td style={{ paddingLeft: 22 }}>{x.name || '—'}{Number(x.qty) > 1 ? <span className="mu"> × {x.qty}</span> : ''}</td><td>{fmt(x.v)}</td></tr>)}
                </React.Fragment>
              ))}
              <tr className="tot"><td>Jami</td><td>{fmt(r.inv)} so‘m</td></tr>
            </tbody>
          </table></div>
        </div>
      </div>
    </>
  );
}

/* ---------- Zararsizlik nuqtasi (butun davr bo'yicha) ---------- */
function Breakeven({ r }) {
  const T = r.total, B = r.breakeven;
  if (!(T.revenue > 0)) return <div className="card pad empty">Zararsizlik nuqtasi uchun savdo rejasi va narxlar kerak.</div>;
  const steps = Array.from({ length: 11 }, (_, i) => i / 10);
  const rev = s => T.revenue * s, cost = s => T.fixed + T.variable * s;
  const ys = niceScale(0, Math.max(rev(1), cost(1)) * 1.05, 7);
  const W = 760, H = 360, L = 80, R = 20, Tp = 20, Bt = 40, pw = W - L - R, ph = H - Tp - Bt;
  const X = s => L + s * pw, Yf = v => Tp + ph - v / ys.max * ph;
  const path = fn => steps.map((s, i) => `${i ? 'L' : 'M'} ${X(s)} ${Yf(fn(s))}`).join(' ');
  const ticks = []; for (let v = 0; v <= ys.max + 1e-6; v += ys.step) ticks.push(v);
  return (
    <div className="two" style={{ alignItems: 'start' }}>
      <div className="card pad">
        <h3 style={{ marginBottom: 10 }}>Zararsizlik grafigi ({r.months} oy)</h3>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Zararsizlik grafigi">
          {ticks.map(v => <g key={v}><line x1={L} x2={W - R} y1={Yf(v)} y2={Yf(v)} stroke="#e4e4e0" /><text x={L - 8} y={Yf(v) + 4} fontSize="11" fill="#6b6b66" textAnchor="end">{fmtAxis(v)}</text></g>)}
          <path d={path(() => T.fixed)} fill="none" stroke="#c98a1c" strokeWidth="2" />
          <path d={path(cost)} fill="none" stroke="#b8382b" strokeWidth="2.5" />
          <path d={path(rev)} fill="none" stroke="#2e8b3d" strokeWidth="2.5" />
          {Number.isFinite(B.share) && B.share <= 1 && <g><line x1={X(B.share)} x2={X(B.share)} y1={Tp} y2={H - Bt} stroke="#12151C" strokeDasharray="5 4" />
            <text x={X(B.share) + 6} y={Tp + 12} fontSize="11.5" fontWeight="700">Zararsizlik: {pct(B.share)}</text></g>}
          {steps.map(s => <text key={s} x={X(s)} y={H - Bt + 18} fontSize="10.5" fill="#6b6b66" textAnchor="middle">{Math.round(s * 100)}%</text>)}
          <line x1={L} y1={Tp} x2={L} y2={H - Bt} stroke="#999" /><line x1={L} y1={H - Bt} x2={W - R} y2={H - Bt} stroke="#999" />
        </svg>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13, fontWeight: 700, marginTop: 6 }}>
          {[['#2e8b3d', 'Daromad'], ['#b8382b', 'Umumiy xarajat'], ['#c98a1c', 'O‘zgarmas xarajat']].map(([c, t]) => <span key={t}><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: c, marginRight: 6 }} />{t}</span>)}
        </div>
        <p className="mu" style={{ fontSize: 12.5, marginTop: 6 }}>X o‘qi — rejadagi savdo hajmining necha foizi bajarilgani. Yashil chiziq qizildan yuqoriga o‘tgan nuqta — zararsizlik nuqtasi.</p>
      </div>
      <div>
        <div className="card"><table className="tn-tbl"><tbody>
          <tr><td>Rejadagi daromad ({r.months} oy)</td><td>{mln(T.revenue)}</td></tr>
          <tr><td>O‘zgarmas xarajatlar</td><td>{mln(T.fixed)}</td></tr>
          <tr><td>O‘zgaruvchan xarajatlar</td><td>{mln(T.variable)}</td></tr>
          <tr><td>Marjinal daromad</td><td>{mln(T.margin)} <span className="mu">({pct(T.marginPct)})</span></td></tr>
          <tr className="tot"><td>Zararsizlik — rejaning qancha qismi</td><td style={{ color: B.share > 1 ? 'var(--red)' : 'inherit' }}>{Number.isFinite(B.share) ? pct(B.share) : 'Erishib bo‘lmaydi'}</td></tr>
          <tr><td>Zararsizlik daromadi</td><td>{Number.isFinite(B.revenue) ? mln(B.revenue) : '—'}</td></tr>
          <tr><td>Kerakli sotuvlar ({r.months} oyda)</td><td>{Number.isFinite(B.units) ? fmt(Math.ceil(B.units)) : '—'}</td></tr>
          <tr><td>Oyiga sotuvlar</td><td>{Number.isFinite(B.perMonth) ? fmt(Math.ceil(B.perMonth)) : '—'}</td></tr>
        </tbody></table></div>
        {B.share > 1 && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>Rejadagi savdo hajmi o‘zgarmas xarajatlarni qoplamaydi: reja {pct(B.share)} bajarilgandagina zararsizlikka chiqiladi.</div>}
      </div>
    </div>
  );
}

export default function FModelPage() {
  const { diag, update, fullEdit } = useDiag();
  const ro = !fullEdit;
  const fin = diag.fin || {};
  // Mahsulot id'lari bir marta yaratiladi va saqlanadi — savdo rejasi shu id'larga bog'lanadi
  const d = useMemo(() => (fin.tannarx && Array.isArray(fin.tannarx.items) ? withIds({ vpct: [], ...fin.tannarx }) : EMPTY), [fin.tannarx]);
  useEffect(() => { if (fullEdit && fin.tannarx && d !== fin.tannarx && d.items.some((it, i) => !fin.tannarx.items[i]?.id)) update({ fin: { ...fin, tannarx: d } }); }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const model = useMemo(() => ({ ...MODEL_DEFAULT, start: `${new Date().getFullYear()}-01`, ...(fin.model || {}) }), [fin.model]);
  const r = useMemo(() => calcModel(d, model), [d, model])
  const [tab, setTab] = useState('model');
  const [year, setYear] = useState(0);
  const putD = next => update({ fin: { ...fin, tannarx: withIds(next) } });
  const putM = patch => update({ fin: { ...fin, tannarx: d, model: { ...model, ...patch } } }); // id'lar ham saqlanadi

  return (
    <section className="screen"><div className="wrap wide">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <h1 style={{ fontSize: 28, marginBottom: 4 }}>Moliyaviy model</h1>
          <p className="mu">{r.months} oylik prognoz: daromad, xarajat, sof foyda, investitsiya qoplanishi va zararsizlik nuqtasi.</p>
        </div>
        <button className="btn ghost sm no-print" onClick={() => window.print()}>🖨 Chop etish</button>
      </div>
      <div className="note no-print">🔗 Doimiy xarajatlar, mahsulotlar, investitsiya va soliqlar <Link to="../tannarx">Tannarx</Link> bilan umumiy — bir joyda kiritasiz, ikkalasida ishlatiladi. Bu yerda qo‘shimcha ravishda oylik savdo rejasi, foyda solig‘i va investor ulushi kiritiladi.</div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', marginBottom: 14 }}>
        <div className="kpi"><div className="lb">Investitsiya</div><div className="vl" style={{ fontSize: 20 }}>{mln(r.inv)}</div></div>
        <div className="kpi"><div className="lb">1-yil daromadi</div><div className="vl" style={{ fontSize: 20 }}>{mln(r.years[0]?.revenue || 0)}</div></div>
        <div className="kpi"><div className="lb">1-yil sof foydasi</div><div className="vl" style={{ fontSize: 20, ...neg(r.years[0]?.net || 0) }}>{mln(r.years[0]?.net || 0)}</div></div>
        <div className="kpi"><div className="lb">Qoplanish muddati</div><div className="vl" style={{ fontSize: 20, color: r.inv > 0 && !r.payback ? 'var(--red)' : 'inherit' }}>{r.inv <= 0 ? '—' : r.payback ? `${r.payback} oy` : 'Qoplanmaydi'}</div></div>
        <div className="kpi"><div className="lb">Zararsizlik</div><div className="vl" style={{ fontSize: 20 }}>{Number.isFinite(r.breakeven.perMonth) ? `${fmt(Math.ceil(r.breakeven.perMonth))} ta/oy` : '—'}</div></div>
      </div>

      <div className="filters no-print">
        {[['model', 'Moliyaviy model'], ['plan', 'Savdo rejasi va sozlamalar'], ['inputs', 'Xarajatlar va investitsiya'], ['res', 'Natijalar'], ['be', 'Zararsizlik nuqtasi']].map(([k, t]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}
      </div>

      {!r.items.length && tab !== 'inputs' ? (
        <div className="card pad empty"><span className="em">📐</span><h3>Mahsulot yoki xizmat kiritilmagan</h3><p style={{ marginTop: 8 }}>Avval «Xarajatlar va investitsiya» bo‘limida (yoki Tannarxda) mahsulot/xizmatlar va xarajatlarni kiriting.</p>
          {!ro && <button className="btn" style={{ marginTop: 12 }} onClick={() => setTab('inputs')}>Kiritishga o‘tish</button>}</div>
      ) : (
        <>
          {tab === 'model' && <ModelTable r={r} year={Math.min(year, r.years.length - 1)} setYear={setYear} />}
          {tab === 'plan' && (
            <>
              <div className="card pad pf tn" style={{ marginBottom: 14 }}>
                <div className="tn-grid">
                  <label>Boshlanish oyi<input type="month" disabled={ro} value={model.start} onChange={e => e.target.value && putM({ start: e.target.value })} style={{ marginTop: 4 }} /></label>
                  <label>Muddat<select disabled={ro} value={model.months} onChange={e => putM({ months: Number(e.target.value) })} style={{ marginTop: 4 }}>{[12, 24, 36, 48, 60].map(n => <option key={n} value={n}>{n / 12} yil ({n} oy)</option>)}</select></label>
                  <label>Foyda solig‘i, %<input type="number" min="0" max="100" step="0.5" disabled={ro} value={model.profitTax} onChange={e => putM({ profitTax: e.target.value })} style={{ marginTop: 4 }} /></label>
                  <label>Investor ulushi (sof foydadan), %<input type="number" min="0" max="100" step="1" disabled={ro} value={model.investorShare} onChange={e => putM({ investorShare: e.target.value })} style={{ marginTop: 4 }} /></label>
                </div>
              </div>
              <SalesPlan r={r} model={model} put={putM} ro={ro} year={Math.min(year, r.years.length - 1)} setYear={setYear} />
            </>
          )}
          {tab === 'res' && <Results r={r} d={d} model={model} />}
          {tab === 'be' && <Breakeven r={r} />}
        </>
      )}
      {tab === 'inputs' && <FinInputs d={d} put={putD} ro={ro} model />}
    </div></section>
  );
}
