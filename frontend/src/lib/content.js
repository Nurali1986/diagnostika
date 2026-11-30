// Kontent reja: ro'yxatlar (shablondagi tanlovlar) va oylik strategiya hisobi.
// Maqsadlar Dashboarddagi voronka guruhlari bilan bir xil — har biriga CJM bloki mos keladi.
export const GOALS = [
  { key: 'Tanilish', block: 'B03', cls: 'tanilish' },
  { key: 'Ishonch', block: 'B04', cls: 'ishonch' },
  { key: 'Sotuv', block: 'B05', cls: 'sotuv' },
  { key: 'Qayta sotuv', block: 'B07', cls: 'qayta' },
  { key: 'Tavsiya', block: 'B08', cls: 'tavsiya' },
];
export const CTYPES = ['Expertniy', 'Sotuvchi', 'Lifestyle', 'Trend', 'Motivatsion', 'Ko‘ngil ochar', 'Lifehack', 'Atmosfera', 'AB natija', 'Hamkor'];
export const VTYPES = ['Odam gapirgan reels', 'Montaj reels', 'Dialog', 'Ozvuchka', 'Rasm'];
export const FORMATS = ['Turib kameraga qarab', 'O‘tirib kameraga qarab', 'Ikki kishi ekranda', 'Yarim-yarim', 'Yarim-yarim (after / before)', 'Podcast', 'Kadr ustiga yozuv', 'Ozvuchka', 'Telefonning o‘zida', 'Rasm'];
// Ishlab chiqarish bosqichlari (tartib bilan); oxirgisi — e'lon qilingan
export const STATUSES = ['Reja', 'Ssenariy yozilgan', 'Syomka qilingan', 'Montaj qilingan', 'Post qilingan'];
export const DONE = 'Post qilingan';
export const STATUS_COLOR = { 'Reja': '#94A3B8', 'Ssenariy yozilgan': '#7C4DFF', 'Syomka qilingan': '#F5A524', 'Montaj qilingan': '#5B8DEF', 'Post qilingan': '#15B67A' };
export const IDEA_STATUSES = ['Yangi', 'Ma’qul', 'Rejaga olindi', 'Rad etildi'];
// Yangi oy uchun boshlang'ich strategiya (shablondagi nisbat: 30 ta kontent)
export const DEFAULT_PLAN = { 'Tanilish': 15, 'Ishonch': 7, 'Sotuv': 8, 'Qayta sotuv': 0, 'Tavsiya': 0 };

const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const WD = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const monthName = k => `${MONTHS[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`;
export const shiftMonth = (k, n) => { const d = new Date(Number(k.slice(0, 4)), Number(k.slice(5)) - 1 + n, 1); return monthKey(d); };
export const weekday = day => (day ? WD[new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8))).getDay()] : '');
export const fmtDate = day => (day ? `${Number(day.slice(8))}.${day.slice(5, 7)}` : '');
// Oyning birinchi bo'sh kuni (yangi kontent uchun taklif): oxirgi rejalangan kundan keyingi kun
export function nextDay(items, month) {
  const days = items.filter(x => x.day && x.day.startsWith(month)).map(x => x.day).sort();
  const last = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  const n = days.length ? Math.min(last, Number(days[days.length - 1].slice(8)) + 1) : 1;
  return `${month}-${String(n).padStart(2, '0')}`;
}

export const inMonth = (items, month) => items.filter(x => x.kind === 'plan' && x.day && x.day.startsWith(month));

/* Oylik strategiya: har bir maqsad bo'yicha reja soni, jadvaldagi soni va e'lon qilingani (fakt), ulushlari bilan */
export function strategy(items, month, plan) {
  const list = inMonth(items, month), P = plan || {};
  const rows = GOALS.map(g => {
    const mine = list.filter(x => x.goal === g.key);
    return { ...g, plan: Number(P[g.key]) || 0, scheduled: mine.length, fact: mine.filter(x => x.status === DONE).length };
  });
  const other = list.filter(x => !GOALS.some(g => g.key === x.goal));
  if (other.length) rows.push({ key: 'Maqsadsiz', cls: '', plan: 0, scheduled: other.length, fact: other.filter(x => x.status === DONE).length });
  const tot = rows.reduce((a, r) => ({ plan: a.plan + r.plan, scheduled: a.scheduled + r.scheduled, fact: a.fact + r.fact }), { plan: 0, scheduled: 0, fact: 0 });
  rows.forEach(r => { r.planShare = tot.plan ? r.plan / tot.plan : 0; r.factShare = tot.fact ? r.fact / tot.fact : 0; r.done = r.plan ? r.fact / r.plan : null; });
  return { rows, total: { ...tot, done: tot.plan ? tot.fact / tot.plan : null } };
}

// Ishlab chiqarish bosqichlari bo'yicha sonlar
export const pipeline = list => STATUSES.map(s => ({ status: s, n: list.filter(x => (x.status || 'Reja') === s).length }));
export const countBy = (list, field) => { const m = {}; list.forEach(x => { const k = x[field] || '—'; m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
