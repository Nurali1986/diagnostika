import React, { useMemo } from 'react';
import { useDiag } from './DiagLayout.jsx';
import { Link } from 'react-router-dom';
import { calcTannarx, EMPTY, PRESETS, niceScale, fmt, fmtAxis } from '../lib/tannarx.js';
import { GROUPS, newId, withIds } from '../lib/fmodel.js';

const clone = o => JSON.parse(JSON.stringify(o));

/* Raqam maydoni: o'ng tomonida birlik (so'm, %, dona) */
function Num({ value, unit, onChange, disabled, step, title, placeholder = '0' }) {
  return (
    <div className="tn-num" title={title}>
      <input type="number" min="0" step={step} value={value ?? ''} placeholder={placeholder} disabled={disabled} onChange={e => onChange(e.target.value)} />
      <span>{unit}</span>
    </div>
  );
}
const Head = ({ n, title, hint }) => (
  <div className="tn-head"><span>{n}</span><h3>{title}</h3><em>{hint}</em></div>
);

/* Zararsizlik grafigi: kirim, umumiy xarajat va doimiy xarajat sotilgan dona soniga nisbatan */
function Chart({ r }) {
  const xs = niceScale(0, (Number.isFinite(r.overallBreakeven) ? Math.max(r.totalCap, r.overallBreakeven * 1.3) : r.totalCap * 1.3) || 1, 10);
  const xMax = xs.max || 1, xStep = xs.step || 1;
  const kirim = x => r.avgPrice * x, cost = x => r.fixedTotal + r.avgVarCost * x, fixed = () => r.fixedTotal;
  const ys = niceScale(0, Math.max(kirim(xMax), cost(xMax)) * 1.05 || 1, 7);
  const yMax = ys.max || 1, yStep = ys.step || 1;
  const pts = []; for (let x = 0; x <= xMax + 1e-4; x += xStep) pts.push(Math.round(x * 100) / 100);
  const W = 760, H = 380, L = 76, R = 20, T = 20, B = 40, pw = W - L - R, ph = H - T - B;
  const X = x => L + x / xMax * pw, Y = y => T + ph - y / yMax * ph;
  const area = fn => `M ${X(0)} ${Y(0)} ` + pts.map(x => `L ${X(x)} ${Y(fn(x))} `).join('') + `L ${X(xMax)} ${Y(0)} Z`;
  const line = fn => pts.map((x, i) => `${i ? 'L' : 'M'} ${X(x)} ${Y(fn(x))} `).join('');
  const yTicks = []; for (let y = 0; y <= yMax + 1e-4; y += yStep) yTicks.push(y);
  const be = Number.isFinite(r.overallBreakeven) && r.overallBreakeven <= xMax ? r.overallBreakeven : null;
  const SER = [[kirim, '#2e8b3d', '#3fae4e', 0.45], [cost, '#b8382b', '#d9483a', 0.55], [fixed, '#c98a1c', '#f0a828', 0.9]];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Zararsizlik grafigi">
      {yTicks.map(y => <g key={y}><line x1={L} x2={W - R} y1={Y(y)} y2={Y(y)} stroke="#e4e4e0" /><text x={L - 10} y={Y(y) + 4} fontSize="11" fill="#6b6b66" textAnchor="end">{fmtAxis(y)}</text></g>)}
      {SER.map(([fn, , fill, op], i) => <path key={'a' + i} d={area(fn)} fill={fill} fillOpacity={op} />)}
      {SER.map(([fn, stroke], i) => <g key={'l' + i}><path d={line(fn)} fill="none" stroke={stroke} strokeWidth="2" />{pts.map(x => <circle key={x} cx={X(x)} cy={Y(fn(x))} r="3" fill={stroke} />)}</g>)}
      {be != null && <g><line x1={X(be)} x2={X(be)} y1={T} y2={H - B} stroke="#12151C" strokeDasharray="5 4" />
        <text x={X(be) + 6} y={T + 12} fontSize="11.5" fontWeight="700" fill="#12151C">Zararsizlik: {fmt(Math.ceil(be))}</text></g>}
      {pts.map(x => <text key={x} x={X(x)} y={H - B + 18} fontSize="10" fill="#6b6b66" textAnchor="middle">{fmt(x)}</text>)}
      <line x1={L} y1={T} x2={L} y2={H - B} stroke="#999" /><line x1={L} y1={H - B} x2={W - R} y2={H - B} stroke="#999" />
    </svg>
  );
}

function Results({ r }) {
  const ok = r.profitAtFullCap >= 0, reach = r.overallBreakeven <= r.totalCap, inf = v => v === Infinity;
  return (
    <>
      <div className={'tn-verdict ' + (ok ? 'ok' : 'bad')}>
        <b>{ok ? 'To‘liq sig‘im/quvvatda biznes foyda beradi' : 'To‘liq sig‘im/quvvatda ham zarar ko‘radi'}</b>
        <div className="tn-big">{ok ? '+' : '−'}{fmt(Math.abs(r.profitAtFullCap))} so‘m / oy</div>
        <p>{ok ? `Barcha ${fmt(r.totalCap)} dona/o‘rin to‘liq sotilganda, doimiy xarajatlar qoplanganidan keyin shuncha sof foyda qoladi.`
          : `Barcha ${fmt(r.totalCap)} dona/o‘rin to‘liq sotilgan taqdirda ham xarajatlar daromaddan ${fmt(Math.abs(r.profitAtFullCap))} so‘mga oshib ketadi. `
            + (inf(r.overallBreakeven) ? 'Joriy narx va xarajatlar bilan zararsizlik nuqtasiga umuman yetib bo‘lmaydi.' : `Zararsizlik nuqtasiga yetish uchun ${fmt(Math.ceil(r.overallBreakeven))} dona/o‘rin kerak, lekin mavjudi bor-yo‘g‘i ${fmt(r.totalCap)}.`)}</p>
      </div>

      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', marginBottom: 18 }}>
        <div className="kpi"><div className="lb">Jami doimiy xarajat / oy</div><div className="vl" style={{ fontSize: 22 }}>{fmt(r.fixedTotal)}</div><div className="sb">amortizatsiya bilan</div></div>
        <div className="kpi"><div className="lb">Jami sig‘im / quvvat</div><div className="vl" style={{ fontSize: 22 }}>{fmt(r.totalCap)}</div><div className="sb">dona / o‘rin, oyiga</div></div>
        <div className="kpi"><div className="lb">O‘rtacha foyda ulushi / dona</div><div className="vl" style={{ fontSize: 22 }}>{fmt(r.weightedAvgMargin)}</div></div>
        <div className="kpi"><div className="lb">Umumiy zararsizlik nuqtasi</div><div className="vl" style={{ fontSize: 22, color: reach ? 'inherit' : 'var(--red)' }}>{inf(r.overallBreakeven) ? '—' : fmt(Math.ceil(r.overallBreakeven))}</div><div className="sb">mavjud sig‘im: {fmt(r.totalCap)}</div></div>
      </div>

      <h3 style={{ margin: '0 0 10px' }}>Mahsulot/xizmat bo‘yicha tafsilot</h3>
      <div className="card" style={{ overflowX: 'auto', marginBottom: 8 }}><table className="tn-tbl">
        <thead><tr><th>Nomi</th><th>Narx</th><th>Sof tannarx*</th><th>Foyda ulushi*</th><th>To‘liq tannarx**</th><th>Zararsizlik (kerak / mavjud)</th></tr></thead>
        <tbody>{r.rows.map((x, i) => (
          <tr key={i}><td><b>{x.name}</b></td><td>{fmt(x.price)}</td><td>{fmt(x.variableCost)}</td><td style={{ color: x.margin <= 0 ? 'var(--red)' : 'inherit' }}>{fmt(x.margin)}</td>
            <td style={{ color: x.fullTannarx > x.price ? 'var(--red)' : 'inherit', fontWeight: 800 }}>{fmt(x.fullTannarx)}</td>
            <td style={{ color: x.breakevenUnits > x.cap ? 'var(--red)' : 'inherit' }}>{inf(x.breakevenUnits) ? '—' : fmt(Math.ceil(x.breakevenUnits))} / {fmt(x.cap)}</td></tr>))}
          <tr className="tot"><td>JAMI (to‘liq sig‘im/quvvatda)</td><td /><td /><td>{fmt(r.totalMarginAtFullCap)}</td><td />
            <td style={{ color: reach ? 'inherit' : 'var(--red)' }}>{inf(r.overallBreakeven) ? '—' : fmt(Math.ceil(r.overallBreakeven))} / {fmt(r.totalCap)}</td></tr></tbody>
      </table></div>
      <p style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 18 }}>
        * Sof tannarx va foyda ulushi — bir donaga/xizmatga to‘g‘ri keladigan xom-ashyo, komissiya, boshqa o‘zgaruvchan xarajat va soliqni hisobga oladi.<br />
        ** To‘liq tannarx — doimiy xarajatlar sig‘im/quvvat ulushiga qarab shu mahsulot/xizmatga taqsimlangan holda, bir donaga to‘g‘ri keladigan umumiy xarajat. Qizil — to‘liq tannarx sotish narxidan yuqori.
      </p>

      <div className="two" style={{ alignItems: 'start' }}>
        <div>
          <h3 style={{ margin: '0 0 10px' }}>Boshlang‘ich sarmoya</h3>
          <div className="card" style={{ marginBottom: 18 }}><table className="tn-tbl">
            <tbody>
              <tr><td>Jami bir martalik xarajat</td><td>{fmt(r.onceTotal)} so‘m</td></tr>
              <tr><td>Amortizatsiya muddati</td><td>{fmt(r.amortMonths)} oy</td></tr>
              <tr><td>Oylik amortizatsiya (doimiy xarajatga qo‘shilgan)</td><td>{fmt(r.monthlyAmort)} so‘m</td></tr>
              <tr><td>Sof oylik doimiy xarajat (amortizatsiyasiz)</td><td>{fmt(r.monthlyFixedTotal)} so‘m</td></tr>
              <tr><td>To‘liq sig‘imdagi oylik tushum</td><td>{fmt(r.revenue)} so‘m</td></tr>
              <tr className="tot"><td>Sarmoyaning qoplanish muddati</td><td style={{ color: inf(r.paybackMonths) && r.onceTotal > 0 ? 'var(--red)' : 'inherit' }}>{r.onceTotal <= 0 ? '—' : inf(r.paybackMonths) ? 'Qoplanmaydi (zarar)' : fmt(Math.ceil(r.paybackMonths)) + ' oy'}</td></tr>
            </tbody>
          </table></div>
        </div>
        <div className="card pad">
          <h3 style={{ marginBottom: 10 }}>Zararsizlik grafigi</h3>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 8, fontSize: 13, fontWeight: 700 }}>
            {[['#2e8b3d', 'Kirim'], ['#b8382b', 'Umumiy xarajatlar'], ['#c98a1c', 'Doimiy xarajatlar']].map(([c, t]) => <span key={t}><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: c, marginRight: 6 }} />{t}</span>)}
          </div>
          {r.totalCap > 0 ? <Chart r={r} /> : <p style={{ color: 'var(--muted)', fontSize: 14 }}>Grafik uchun kamida bitta mahsulot/xizmatda sig‘im/quvvat kiritilishi kerak.</p>}
          <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 8 }}>X o‘qi — sotilgan dona/o‘rin soni (oyiga), Y o‘qi — summa (so‘m). Yashil chiziq qizil chiziqdan yuqoriga o‘tgan nuqta — zararsizlik nuqtasi.</p>
        </div>
      </div>
    </>
  );
}

/* Umumiy kiritish kartasi: Tannarx va Moliyaviy model shu ma'lumotdan foydalanadi (diag.fin.tannarx) */
export function FinInputs({ d, put, ro, model }) {
  const setRow = (list, i, patch) => put({ ...d, [list]: (d[list] || []).map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const addRow = (list, row) => put({ ...d, [list]: [...(d[list] || []), row] });
  const delRow = (list, i) => put({ ...d, [list]: (d[list] || []).filter((_, j) => j !== i) });
  const Del = ({ onClick }) => (ro ? <span /> : <button className="tn-del" onClick={onClick} title="O‘chirish">×</button>);
  return (
    <div className="card pad tn" style={{ marginBottom: 18 }}>
      <Head n="1" title="Doimiy xarajatlar" hint="oyiga, savdo hajmidan qat’i nazar" />
      {d.fixed.map((x, i) => (
        <div className="tn-row" key={i}>
          <input value={x.name} placeholder="Xarajat nomi (masalan: Ijara)" disabled={ro} onChange={e => setRow('fixed', i, { name: e.target.value })} />
          <Num value={x.val} unit="so‘m" disabled={ro} onChange={v => setRow('fixed', i, { val: v })} />
          <Del onClick={() => delRow('fixed', i)} />
        </div>
      ))}
      {!ro && <button className="tn-add" onClick={() => addRow('fixed', { name: '', val: '' })}>+ Xarajat qo‘shish</button>}

      <Head n="2" title="Mahsulot / xizmatlar" hint="narx, o‘zgaruvchan xarajatlar va sig‘im/quvvat" />
      {d.items.map((x, i) => (
        <div className="tn-item" key={x.id || i}>
          <div className="tn-row" style={{ gridTemplateColumns: '1fr 34px', marginBottom: 10 }}>
            <input value={x.name} placeholder="Nomi (masalan: 1L suv yoki Ingliz tili kursi)" disabled={ro} style={{ fontWeight: 800, fontSize: 15.5 }} onChange={e => setRow('items', i, { name: e.target.value })} />
            <Del onClick={() => delRow('items', i)} />
          </div>
          <div className="tn-grid">
            <label>Sotish narxi (dona / oy)<Num value={x.price} unit="so‘m" disabled={ro} onChange={v => setRow('items', i, { price: v })} /></label>
            <label>Oylik sig‘im / quvvat<Num value={x.cap} unit="dona" disabled={ro} onChange={v => setRow('items', i, { cap: v })} /></label>
            <label>Xom-ashyo / material <em>(tovar uchun)</em><Num value={x.mat} unit="so‘m" disabled={ro} onChange={v => setRow('items', i, { mat: v })} /></label>
            <label>Komissiya / ulush <em>(xizmat uchun)</em><Num value={x.comm} unit="%" step="0.1" disabled={ro} onChange={v => setRow('items', i, { comm: v })} /></label>
            <label>Boshqa o‘zgaruvchan <em>(ixtiyoriy)</em><Num value={x.other} unit="so‘m" disabled={ro} onChange={v => setRow('items', i, { other: v })} /></label>
          </div>
        </div>
      ))}
      {!ro && <button className="tn-add" onClick={() => addRow('items', { id: newId(), name: '', price: '', cap: '', mat: '', comm: '', other: '' })}>+ Mahsulot yoki xizmat qo‘shish</button>}

      <Head n="3" title={model ? 'Investitsiya (bir martalik xarajatlar)' : 'Bir martalik xarajatlar (investitsiya)'} hint="jihoz, ta’mir, marketing — boshida bir marta sarflanadi" />
      {d.once.map((x, i) => (
        <div className="tn-row once g" key={i}>
          <input value={x.name} placeholder="Nomi (masalan: Stol yoki Kompyuter)" disabled={ro} onChange={e => setRow('once', i, { name: e.target.value })} />
          <select value={x.group || ''} disabled={ro} onChange={e => setRow('once', i, { group: e.target.value })} title="Guruh (investitsiya tafsilotlari uchun)">
            <option value="">— guruh —</option>{GROUPS.map(g => <option key={g}>{g}</option>)}
          </select>
          <Num value={x.qty} unit="dona" disabled={ro} title="Soni" onChange={v => setRow('once', i, { qty: v })} />
          <Num value={x.price} unit="so‘m/dona" disabled={ro} onChange={v => setRow('once', i, { price: v })} />
          <Del onClick={() => delRow('once', i)} />
        </div>
      ))}
      {!ro && <button className="tn-add" onClick={() => addRow('once', { name: '', qty: 1, price: '', group: '' })}>+ Qo‘shish</button>}
      {!model && (
        <div className="tn-opt">
          <label>Amortizatsiya muddati<Num value={d.amort} unit="oy" step="1" disabled={ro} onChange={v => put({ ...d, amort: v })} /></label>
          <span>Tannarxda bir martalik xarajatlar shuncha oyga bo‘linib, oylik doimiy xarajatga qo‘shiladi. Moliyaviy modelda esa ular investitsiya sifatida alohida qoplanadi.</span>
        </div>
      )}

      <Head n="4" title="Soliq va daromaddan foiz xarajatlar" hint="sotuv summasidan foizda" />
      <div className="tn-opt" style={{ marginTop: 0, marginBottom: 10 }}><label>Aylanma soliq<Num value={d.tax} unit="%" step="0.1" disabled={ro} onChange={v => put({ ...d, tax: v })} /></label><span>Har bir sotuvdan shu foiz soliq sifatida ayriladi.</span></div>
      {(d.vpct || []).map((x, i) => (
        <div className="tn-row" key={i}>
          <input value={x.name} placeholder="Nomi (masalan: Marketing byudjeti)" disabled={ro} onChange={e => setRow('vpct', i, { name: e.target.value })} />
          <Num value={x.pct} unit="%" step="0.1" disabled={ro} onChange={v => setRow('vpct', i, { pct: v })} />
          <Del onClick={() => delRow('vpct', i)} />
        </div>
      ))}
      {!ro && <button className="tn-add" onClick={() => addRow('vpct', { name: '', pct: '' })}>+ Daromaddan foiz xarajat qo‘shish</button>}
      <p style={{ color: 'var(--muted)', fontSize: 12.5, margin: '8px 0 0' }}>Masalan: ish haqi fondi 3%, marketing 6%, favqulodda holat 2% — sotuv summasiga bog‘liq xarajatlar.</p>
    </div>
  );
}

export default function TannarxPage() {
  const { diag, update, fullEdit } = useDiag();
  const saved = (diag.fin || {}).tannarx;
  const d = saved && Array.isArray(saved.items) ? saved : EMPTY;
  const r = useMemo(() => calcTannarx(d), [d]);
  const ro = !fullEdit;

  const put = next => update({ fin: { ...(diag.fin || {}), tannarx: withIds(next) } });
  const hasData = !!saved && (d.fixed.some(x => x.name || x.val) || d.items.some(x => x.name || x.price) || d.once.some(x => x.name || x.price));
  const preset = k => { if (!hasData || window.confirm('Kiritilgan ma’lumotlar tanlangan namuna bilan almashtirilsinmi?')) put(clone(k === 'blank' ? EMPTY : PRESETS[k])); };
  return (
    <section className="screen"><div className="wrap">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
        <h1 style={{ fontSize: 28, flex: 1 }}>Tannarx va zararsizlik nuqtasi</h1>
        <button className="btn ghost sm no-print" onClick={() => window.print()}>🖨 Chop etish</button>
      </div>
      <p style={{ color: 'var(--muted)', marginBottom: 12 }}>Tovar ishlab chiqarish, savdo yoki xizmat — qaysi biznes bo‘lishidan qat’i nazar ishlaydi. Har bir mahsulot/xizmat uchun aniq summadagi (xom-ashyo) va foizdagi (komissiya, ulush) xarajatni kiriting; kerak bo‘lmaganini bo‘sh qoldiring. Natija pastda darhol qayta hisoblanadi.</p>
      {!ro && (
        <div className="filters no-print">
          <span style={{ color: 'var(--muted)', fontSize: 13, alignSelf: 'center' }}>Namuna bilan to‘ldirish:</span>
          <button onClick={() => preset('service')}>Xizmat (o‘quv markazi)</button>
          <button onClick={() => preset('goods')}>Tovar (suv zavodi)</button>
          <button onClick={() => preset('blank')}>Bo‘sh boshlash</button>
        </div>
      )}
      {ro && <div className="note">Bu sahifani faqat ko‘ra olasiz. Ma’lumotlarni rahbar yoki Project manager kiritadi.</div>}
      <div className="note no-print">🔗 Bu ma’lumotlar <Link to="../moliya-model">Moliyaviy model</Link> bilan umumiy: shu yerda o‘zgartirsangiz, model ham yangilanadi.</div>

      <FinInputs d={d} put={put} ro={ro} />

      {r ? <Results r={r} /> : <div className="card pad empty"><span className="em">🧮</span><h3>Natija uchun ma’lumot yetarli emas</h3><p style={{ marginTop: 8 }}>Kamida bitta doimiy xarajat va bitta mahsulot yoki xizmat kiriting.</p></div>}
    </div></section>
  );
}
