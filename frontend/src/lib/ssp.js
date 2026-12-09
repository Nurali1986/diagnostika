// SSP jadvali: «Taklif etilayotgan tizim»ga N oyda erishish uchun oyma-oy va kunma-kun REJA, hamda kiritilgan FAKT bilan solishtirish.
import { scoreOf } from './model.js';
import { questionsFor } from './tiers.js';
import { STAGES, funnelCfg, normBench, defaultTarget, defaultMultiplier, targetReport, totalSales } from './funnel.js';

/* ---------- Sana yordamchilari (mahalliy vaqt, 'YYYY-MM-DD') ---------- */
const p2 = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export function addMonths(s, n) {
  const d = parse(s), day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return iso(d);
}
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export const fmtDay = s => `${Number(s.slice(8))}-${MONTHS[Number(s.slice(5, 7)) - 1]}`;

/* Davrlar: boshlanish sanasidan boshlab har biri bir oy. Har davr 7 kunlik haftalarga bo'linadi. */
export function periods(start, months) {
  const out = [];
  for (let i = 0; i < months; i++) {
    const from = addMonths(start, i), to = addDays(addMonths(start, i + 1), -1);
    const days = [];
    for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
    const weeks = [];
    for (let w = 0; w < days.length; w += 7) weeks.push(days.slice(w, w + 7));
    const m = Number(from.slice(5, 7)) - 1;
    out.push({ i, from, to, days, weeks, name: from.slice(8) === '01' ? MONTHS[m] : `${fmtDay(from)} – ${fmtDay(to)}` });
  }
  return out;
}

/* ---------- Maqsad (Dashboarddagi «Taklif etilayotgan tizim» bilan bir xil hisob) ---------- */
export function targetOf(diag, benchAll) {
  const cjm = diag.cjm || {}, ejm = diag.ejm || {};
  const cfg = funnelCfg(diag.funnel);
  const bench = normBench((benchAll || {})[cjm.ind || 'universal'] || (benchAll || {}).universal);
  const c = scoreOf(questionsFor(diag, 'cjm'), cjm.ans || {}), e = scoreOf(questionsFor(diag, 'ejm'), ejm.ans || {});
  const overall = c.answered && e.answered ? (c.pct + e.pct) / 2 : c.answered ? c.pct : e.answered ? e.pct : 0;
  const target = cfg.target || defaultTarget(cfg.vals, defaultMultiplier(overall / 100));
  return { cfg, bench, target, T: targetReport(cfg, bench, target) };
}

/* ---------- Jadval tuzilishi ---------- */
export const DEPTS = ['Marketing', 'Sotuv', 'Moliya'];
const DEPT_OF = { xabardorlik: 'Marketing', kliklar: 'Marketing', qiziqish: 'Marketing', murojaat: 'Sotuv', diagnostika: 'Sotuv', shartnoma: 'Sotuv', qayta: 'Sotuv', tavsiya: 'Sotuv' };

// Hozirgi sondan maqsadga teng qadamlar bilan: 1-oy oxirida 1/N, ..., N-oy oxirida — to'liq maqsad
export const ramp = (cur, tgt, months) => Array.from({ length: months }, (_, m) => Math.round(cur + (tgt - cur) * (m + 1) / months));

export function defaultRows(cfg, T, months) {
  const rows = (cfg.stages || STAGES).map(s => ({ id: s.key, key: s.key, dept: DEPT_OF[s.key] || (s.group === 'tanilish' || s.group === 'ishonch' ? 'Marketing' : 'Sotuv'), name: cfg.labels[s.key], plan: ramp(cfg.vals[s.key] || 0, T.values[s.key] || 0, months) }));
  const by = Object.fromEntries(rows.map(r => [r.key, r.plan]));
  const sales = Array.from({ length: months }, (_, m) => totalSales({ shartnoma: by.shartnoma[m], qayta: by.qayta[m], tavsiya: by.tavsiya[m] }));
  // Pul ko'rsatkichlari so'mda; reklama byudjeti dollarda kiritilgan bo'lsa — kurs bo'yicha
  const k = cfg.adCurrency === 'USD' ? cfg.usdRate : 1;
  const costCur = cfg.adBudget * k, costTgt = (T.budget.known ? T.budget.monthly : cfg.adBudget) * k;
  const revenue = sales.map(n => Math.round(n * (cfg.price || 0)));
  const cost = ramp(costCur, costTgt, months);
  return [
    ...rows,
    { id: 'jami', key: 'jami', dept: 'Sotuv', name: 'Jami sotuv', plan: sales, auto: true },
    { id: 'daromad', key: 'daromad', dept: 'Moliya', name: 'Daromad, so‘m', plan: revenue, money: true },
    { id: 'xarajat', key: 'xarajat', dept: 'Moliya', name: 'Reklama xarajati, so‘m', plan: cost, money: true },
    { id: 'foyda', key: 'foyda', dept: 'Moliya', name: 'Foyda (daromad − xarajat), so‘m', plan: revenue.map((r, m) => r - cost[m]), money: true, auto: true },
  ];
}

// Yangi SSP: boshlanish sanasi va muddat (oy). Reja maqsaddan avtomatik to'ladi, keyin qo'lda tahrirlanadi.
export const buildSsp = (cfg, T, start, months) => ({ start, months, rows: defaultRows(cfg, T, months) });

/* ---------- Hisob ---------- */
// Avtomatik qatorlar: jami sotuv = shartnoma + qayta + tavsiya; foyda = daromad − xarajat
const AUTO = { jami: [['shartnoma', 1], ['qayta', 1], ['tavsiya', 1]], foyda: [['daromad', 1], ['xarajat', -1]] };
export const isAuto = row => !!(row.auto && AUTO[row.key]);

// facts: {rowId: {kun: son}} → avtomatik qatorlar qo'shilgan holda
export function withAuto(rows, facts) {
  const out = { ...facts };
  rows.filter(isAuto).forEach(r => {
    const parts = AUTO[r.key].map(([k, sign]) => [rows.find(x => x.key === k)?.id, sign]).filter(([id]) => id);
    const days = new Set(parts.flatMap(([id]) => Object.keys(facts[id] || {})));
    out[r.id] = {};
    days.forEach(d => { out[r.id][d] = parts.reduce((a, [id, sign]) => a + sign * (facts[id]?.[d] || 0), 0); });
  });
  return out;
}

export const planOf = (row, m) => Number(row.plan?.[m]) || 0;
export const dayPlan = (row, period) => planOf(row, period.i) / period.days.length;
export const sumFact = (facts, rowId, days) => days.reduce((a, d) => a + (facts[rowId]?.[d] || 0), 0);
export const hasFact = (facts, rowId, days) => days.some(d => facts[rowId]?.[d] != null);
// Bajarilish: fakt / reja. Reja 0 bo'lsa — null (hisoblab bo'lmaydi)
export const pctOf = (fact, plan) => (plan > 0 ? fact / plan : null);

// Bugungi kungacha bo'lgan reja (davr ichida o'tgan kunlar ulushi) — «grafikdan ortdami/qoldimi»
export function planToDate(row, period, day = today()) {
  const passed = period.days.filter(d => d <= day).length;
  return dayPlan(row, period) * passed;
}

export const fmtN = n => {
  const a = Math.abs(n);
  const v = a >= 100 || Number.isInteger(n) ? Math.round(n) : Math.round(n * 10) / 10;
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ').replace('.', ',');
};
export const fmtPct = p => (p == null ? '—' : Math.round(p * 100) + '%');
