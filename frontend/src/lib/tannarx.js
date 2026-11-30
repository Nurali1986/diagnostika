// Tannarx va zararsizlik nuqtasi (universal kalkulyator: tovar, savdo yoki xizmat).
// Ma'lumot (Moliyaviy model bilan UMUMIY): {fixed:[{name,val}], items:[{id,name,price,cap,mat,comm,other}], once:[{name,qty,price,group}],
//   vpct:[{name,pct}] — daromaddan foiz xarajatlar (ish haqi fondi, marketing va h.k.), amort, tax}
const n = v => { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; };

export const EMPTY = { fixed: [{ name: '', val: '' }], items: [{ name: '', price: '', cap: '', mat: '', comm: '', other: '' }], once: [{ name: '', qty: 1, price: '' }], vpct: [], amort: 24, tax: 5 };

export const PRESETS = {
  service: {
    fixed: [{ name: 'Bino ijarasi', val: 12000000 }, { name: 'Internet', val: 250000 }, { name: 'Elektr toki', val: 700000 }, { name: 'Admin oyligi', val: 5000000 }, { name: 'Buxgalter oyligi', val: 2500000 }],
    items: [{ name: 'Ingliz tili', price: 1000000, cap: 10, mat: '', comm: 40, other: '' }, { name: 'Matematika', price: 900000, cap: 10, mat: '', comm: 40, other: '' }, { name: 'Maktabgacha tayyorlov', price: 700000, cap: 10, mat: '', comm: 40, other: '' }],
    once: [{ name: 'Stol', qty: 30, price: 400000 }, { name: 'Stul', qty: 30, price: 150000 }, { name: 'Doska', qty: 3, price: 500000 }, { name: 'Kompyuter (admin)', qty: 1, price: 6000000 }, { name: 'Konditsioner', qty: 3, price: 3500000 }],
    amort: 24, tax: 5,
  },
  goods: {
    fixed: [{ name: 'Sex ijarasi', val: 15000000 }, { name: 'Ishchilar oyligi (jami)', val: 12000000 }, { name: 'Elektr energiya', val: 4000000 }, { name: 'Transport', val: 3000000 }],
    items: [{ name: '0.5L suv', price: 1500, cap: 50000, mat: 600, comm: '', other: '' }, { name: '1L suv', price: 2500, cap: 40000, mat: 900, comm: '', other: '' }, { name: '19L (karboy) suv', price: 12000, cap: 8000, mat: 3000, comm: '', other: '' }],
    once: [{ name: 'Suv tozalash uskunasi', qty: 1, price: 120000000 }, { name: 'Idishga quyish liniyasi', qty: 1, price: 90000000 }, { name: 'Kompyuter (buxgalteriya)', qty: 1, price: 6000000 }],
    amort: 24, tax: 5,
  },
};

/* Hisob. Natija null — hisoblash uchun ma'lumot yetarli emas (doimiy xarajat yoki mahsulot yo'q). */
export function calcTannarx(d) {
  const monthlyFixedTotal = (d.fixed || []).reduce((s, r) => s + n(r.val), 0);
  const onceTotal = (d.once || []).reduce((s, r) => s + n(r.qty) * n(r.price), 0);
  const amortMonths = n(d.amort) || 1;
  const monthlyAmort = onceTotal / amortMonths;
  const fixedTotal = monthlyFixedTotal + monthlyAmort;
  const taxPct = n(d.tax) + (d.vpct || []).reduce((s, r) => s + n(r.pct), 0); // aylanma soliq + daromaddan foiz xarajatlar
  // Nomi ham, narxi ham kiritilmagan bo'sh qatorlar hisobga olinmaydi
  const items = (d.items || []).filter(it => String(it.name || '').trim() || n(it.price) || n(it.cap))
    .map(it => ({ name: String(it.name || '').trim() || 'Nomsiz', price: n(it.price), cap: n(it.cap), mat: n(it.mat), comm: n(it.comm), other: n(it.other) }));
  if (!items.length || fixedTotal === 0) return null;

  const totalCap = items.reduce((s, it) => s + it.cap, 0);
  let totalMarginAtFullCap = 0;
  const rows = items.map(it => {
    const commCost = it.price * (it.comm / 100), taxCost = it.price * (taxPct / 100);
    const variableCost = it.mat + it.other + commCost + taxCost; // sof tannarx: bir donaga o'zgaruvchan xarajat
    const margin = it.price - variableCost;                       // foyda ulushi
    const allocatedFixed = fixedTotal * (totalCap > 0 ? it.cap / totalCap : 0); // doimiy xarajat sig'im ulushiga qarab taqsimlanadi
    const fullTannarx = variableCost + (it.cap > 0 ? allocatedFixed / it.cap : 0);
    const breakevenUnits = margin > 0 ? allocatedFixed / margin : Infinity;
    totalMarginAtFullCap += margin * it.cap;
    return { ...it, variableCost, margin, allocatedFixed, fullTannarx, breakevenUnits };
  });

  const weightedAvgMargin = totalCap > 0 ? totalMarginAtFullCap / totalCap : 0;
  const overallBreakeven = weightedAvgMargin > 0 ? fixedTotal / weightedAvgMargin : Infinity;
  const profitAtFullCap = totalMarginAtFullCap - fixedTotal;
  const paybackMonths = onceTotal > 0 && profitAtFullCap > 0 ? onceTotal / profitAtFullCap : Infinity;
  const revenue = rows.reduce((s, r) => s + r.price * r.cap, 0), varCost = rows.reduce((s, r) => s + r.variableCost * r.cap, 0);
  return { fixedTotal, monthlyFixedTotal, onceTotal, monthlyAmort, amortMonths, paybackMonths, rows, totalCap, weightedAvgMargin, overallBreakeven,
    profitAtFullCap, totalMarginAtFullCap, avgPrice: totalCap > 0 ? revenue / totalCap : 0, avgVarCost: totalCap > 0 ? varCost / totalCap : 0, revenue };
}

/* ---------- Grafik uchun «chiroyli» shkala ---------- */
function niceNum(range, round) {
  if (range <= 0) return 1;
  const exp = Math.floor(Math.log10(range)), f = range / Math.pow(10, exp);
  const nf = round ? (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) : (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10);
  return nf * Math.pow(10, exp);
}
export function niceScale(min, max, maxTicks) {
  const step = niceNum(niceNum(max - min, false) / (maxTicks - 1), true);
  return { min: Math.floor(min / step) * step, max: Math.ceil(max / step) * step, step };
}

export const fmt = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const fmtAxis = y => {
  if (Math.abs(y) >= 1e9) { const v = y / 1e9; return (Number.isInteger(v) ? v : v.toFixed(1)) + ' mlrd'; }
  if (Math.abs(y) >= 1e6) { const v = y / 1e6; return (Number.isInteger(v) ? v : v.toFixed(1)) + ' mln'; }
  return fmt(y);
};
