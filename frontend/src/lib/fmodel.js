// Moliyaviy model (36 oy): Tannarx bilan UMUMIY kiritish ma'lumotlari ustiga quriladi.
//   d — diag.fin.tannarx: {fixed, items:[{id,name,price,cap,mat,comm,other}], once:[{name,qty,price,group}], vpct:[{name,pct}], tax}
//   m — diag.fin.model:   {start:'2026-01', months:36, sales:{[itemId]: [oy1, oy2, ...]}, profitTax:12, investorShare:30}
// O'zgaruvchan xarajat (Tannarx bilan bir xil): (xom-ashyo + boshqa) × soni + narx × (komissiya% + aylanma soliq% + daromaddan foiz xarajatlar%)
const n = v => { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; };

export const GROUPS = ['Diagnostika', 'Marketing', 'Sotuv', 'Moliya', 'HR', 'Jihoz va ta’mir', 'Boshqa'];
export const MODEL_DEFAULT = { months: 36, profitTax: 12, investorShare: 30 };
const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

export const newId = () => Math.random().toString(36).slice(2, 10);
// Mahsulotlarga barqaror id beriladi (savdo rejasi shu id ga bog'lanadi)
export function withIds(d) {
  if (!d || !Array.isArray(d.items) || d.items.every(it => it.id)) return d;
  return { ...d, items: d.items.map(it => (it.id ? it : { ...it, id: newId() })) };
}

export const products = d => (d.items || []).filter(it => String(it.name || '').trim() || n(it.price) || n(it.cap));
export const investment = d => (d.once || []).reduce((s, r) => s + n(r.qty) * n(r.price), 0);
export const vpctTotal = d => (d.vpct || []).reduce((s, r) => s + n(r.pct), 0);

// Mahsulotning oylik savdo soni: rejada bo'lsa — rejadan, bo'lmasa — oylik sig'im
export function salesOf(m, it, i) {
  const row = ((m || {}).sales || {})[it.id];
  if (Array.isArray(row) && row[i] !== undefined && row[i] !== '' && row[i] !== null) return n(row[i]);
  return n(it.cap);
}
export const hasPlan = (m, it) => Array.isArray(((m || {}).sales || {})[it.id]);

export function periodLabels(start, months) {
  const [y, mo] = (start || '').split('-').map(Number);
  const y0 = y || new Date().getFullYear(), m0 = (mo || 1) - 1;
  return Array.from({ length: months }, (_, i) => { const k = m0 + i; return { i, year: y0 + Math.floor(k / 12), month: k % 12, name: MONTHS[k % 12], y: Math.floor(i / 12) }; });
}

/* Asosiy hisob. Har oy uchun: daromad, o'zgarmas, o'zgaruvchan, foyda, soliq, sof foyda, ROS, marjinal daromad,
   investitsiya qoplanishi (kumulyativ) va investor ulushi. */
export function calcModel(d, mRaw) {
  const m = { ...MODEL_DEFAULT, ...(mRaw || {}) };
  const months = Math.max(1, Math.min(60, Math.round(n(m.months)) || 36));
  const items = products(d);
  const fixedM = (d.fixed || []).reduce((s, r) => s + n(r.val), 0);
  const revPct = (n(d.tax) + vpctTotal(d)) / 100;
  const inv = investment(d), ptax = n(m.profitTax) / 100, ishare = n(m.investorShare) / 100;
  const labels = periodLabels(m.start, months);
  let cum = -inv, icum = -inv, payback = null, ipayback = null;
  const rows = labels.map(p => {
    const per = items.map(it => {
      const qty = salesOf(m, it, p.i), price = n(it.price), rev = qty * price;
      const vc = qty * (n(it.mat) + n(it.other)) + rev * (n(it.comm) / 100);
      return { id: it.id, qty, rev, vc };
    });
    const revenue = per.reduce((s, x) => s + x.rev, 0);
    const variable = per.reduce((s, x) => s + x.vc, 0) + revenue * revPct;
    const expenses = fixedM + variable, profit = revenue - expenses;
    const tax = Math.max(0, profit) * ptax, net = profit - tax;
    cum += net; icum += net * ishare;
    if (payback === null && cum >= 0) payback = p.i + 1;
    if (ipayback === null && icum >= 0) ipayback = p.i + 1;
    return { ...p, per, revenue, fixed: fixedM, variable, expenses, profit, tax, net, ros: revenue ? net / revenue : null,
      margin: revenue - variable, marginPct: revenue ? (revenue - variable) / revenue : null, cum, investor: net * ishare, icum };
  });
  const sum = (list, k) => list.reduce((s, r) => s + r[k], 0);
  const agg = list => {
    const revenue = sum(list, 'revenue'), variable = sum(list, 'variable'), net = sum(list, 'net');
    return { revenue, fixed: sum(list, 'fixed'), variable, expenses: sum(list, 'expenses'), profit: sum(list, 'profit'), tax: sum(list, 'tax'), net,
      investor: sum(list, 'investor'), margin: revenue - variable, marginPct: revenue ? (revenue - variable) / revenue : null, ros: revenue ? net / revenue : null,
      roi: inv > 0 ? (net - inv) / inv : null, units: list.reduce((s, r) => s + r.per.reduce((a, x) => a + x.qty, 0), 0), months: list.length };
  };
  const years = []; for (let y = 0; y * 12 < months; y++) years.push({ y, ...agg(rows.slice(y * 12, y * 12 + 12)) });
  const total = agg(rows);
  // Zararsizlik nuqtasi (butun davr bo'yicha): o'zgarmas xarajatni marjinal daromad qoplaydigan sotuv ulushi
  const be = total.margin > 0 ? total.fixed / total.margin : Infinity;
  return { rows, years, total, inv, fixedM, revPct, payback, ipayback, months, items,
    breakeven: { share: be, revenue: Number.isFinite(be) ? total.revenue * be : Infinity, units: Number.isFinite(be) ? total.units * be : Infinity, perMonth: Number.isFinite(be) ? total.units * be / months : Infinity } };
}

// Savdo rejasini to'ldirish: boshlang'ich soni, har oy o'sish %, yuqori chegara (sig'im)
export function growRow(startQty, growthPct, cap, months) {
  const out = [];
  let v = n(startQty);
  for (let i = 0; i < months; i++) { out.push(Math.round(cap > 0 ? Math.min(cap, v) : v)); v *= 1 + n(growthPct) / 100; }
  return out;
}
