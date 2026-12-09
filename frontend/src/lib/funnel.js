// Voronka hisob-kitobi — sof funksiyalar (React'ga bog'liq emas, testlar: funnel.test.js).
//
// Asosiy g'oya: bosqichlar bir-biriga ko'paytirilmaydi. Har bir o'tish foizi soha jadvalidagi
// (benchmarks) darajalar bilan solishtiriladi va «yaxshi» darajadan oshmaydi.

// Asosiy (o'rnatilgan) bosqichlar. kind: chain — reklama voronkasi zanjiri (yuqoridan pastga), base — mavjud mijozlardan.
export const BUILTIN = [
  { key: 'xabardorlik', group: 'tanilish', label: 'Reklama/postni ko‘rgan', icon: '👁️', val: 60000, kind: 'chain' },
  { key: 'kliklar', group: 'tanilish', label: 'Sahifaga kirgan', icon: '🖱️', val: 1200, kind: 'chain' },
  { key: 'qiziqish', group: 'ishonch', label: 'Qiziqqan (yozgan)', icon: '🛡️', val: 600, kind: 'chain' },
  { key: 'murojaat', group: 'sotuv', label: 'Murojaat (yozgan / qo‘ng‘iroq)', icon: '📞', val: 90, kind: 'chain' },
  { key: 'diagnostika', group: 'sotuv', label: 'Diagnostika / uchrashuv', icon: '🎧', val: 36, kind: 'chain' },
  { key: 'shartnoma', group: 'sotuv', label: 'Shartnoma', icon: '🤝', val: 9, kind: 'chain', required: true },
  { key: 'qayta', group: 'qayta', label: 'Qayta sotuv', icon: '🔄', val: 0, kind: 'base' },
  { key: 'tavsiya', group: 'tavsiya', label: 'Tavsiya orqali kelgan', icon: '🗣️', val: 0, kind: 'base' },
];
// Zanjirga yangi bosqich qo'shsa bo'ladigan guruhlar (qayta sotuv va tavsiya mavjud mijozlardan hisoblanadi)
export const CHAIN_GROUPS = ['tanilish', 'ishonch', 'sotuv'];
export const GROUP_NAME = { tanilish: 'Tanilish', ishonch: 'Ishonch', sotuv: 'Sotuv', qayta: 'Qayta sotuv', tavsiya: 'Tavsiya' };

/* Joriy bosqichlar ro'yxati (admin «Voronka bosqichlari» sahifasida o'zgartiradi — setStageRegistry).
   Massivlar joyida yangilanadi, shuning uchun ularni import qilgan barcha modullar yangi ro'yxatni ko'radi. */
export const ALL_STAGES = [...BUILTIN];   // admin yashirganlari ham (admin sahifasi uchun)
export const STAGES = [...BUILTIN];       // platformada ishlatiladiganlari
export const CHAIN = [];                  // reklama voronkasi zanjiri (yuqoridan pastga, oxirgisi — shartnoma)
export const BASE_KEYS = [];              // mavjud mijozlar (students) sonidan hisoblanadigan bosqichlar
export const RATE_KEYS = [];              // o'tish foizlari: kalit — o'tish KIRADIGAN bosqich
export const RATE_LABELS = {
  kliklar: 'Ko‘rgan → sahifaga kirgan',
  qiziqish: 'Kirgan → qiziqqan (yozgan)',
  murojaat: 'Qiziqqan → murojaat',
  diagnostika: 'Murojaat → tashrif / uchrashuv',
  shartnoma: 'Tashrif → shartnoma',
  qayta: 'Qolish (mavjud mijozlardan, keyingi davrga)',
  tavsiya: 'Tavsiya (oyiga, mavjud mijozlar ulushi)',
};
const BUILTIN_RATE_LABELS = { ...RATE_LABELS };
const fill = (arr, items) => { arr.splice(0, arr.length, ...items); };

// Zanjir tartibi: guruhlar tartibida, guruh ichida ro'yxatdagi tartibda; shartnoma har doim oxirida
export function chainOf(stages) {
  const ch = [];
  CHAIN_GROUPS.forEach(g => stages.filter(s => s.kind === 'chain' && s.group === g && s.key !== 'shartnoma').forEach(s => ch.push(s.key)));
  if (stages.some(s => s.key === 'shartnoma')) ch.push('shartnoma');
  return ch;
}
function orderStages(list) {
  const ch = chainOf(list);
  return [...ch.map(k => list.find(s => s.key === k)), ...list.filter(s => s.kind === 'base')];
}

/* Admin sozlamasi: [{key, label, icon, hidden, group, custom, val, bench}] — tartib ham shu ro'yxatdan.
   Ro'yxatda bo'lmagan asosiy bosqichlar oxiriga qo'shiladi; shartnomani yashirib bo'lmaydi. */
export function setStageRegistry(conf) {
  const list = [];
  (Array.isArray(conf) ? conf : []).forEach(c => {
    if (!c || typeof c.key !== 'string' || list.some(x => x.key === c.key)) return;
    const b = BUILTIN.find(x => x.key === c.key);
    if (b) list.push({ ...b, label: String(c.label || '').trim() || b.label, icon: c.icon || b.icon, hidden: !b.required && !!c.hidden });
    else if (c.custom && CHAIN_GROUPS.includes(c.group)) list.push({ key: c.key, group: c.group, label: String(c.label || '').trim() || 'Yangi bosqich', icon: c.icon || '⭐', val: num(c.val), kind: 'chain', custom: true, hidden: !!c.hidden, bench: c.bench });
  });
  BUILTIN.forEach(b => { if (!list.some(x => x.key === b.key)) list.push({ ...b }); });
  const all = orderStages(list);
  fill(ALL_STAGES, all);
  fill(STAGES, all.filter(s => !s.hidden));
  fill(CHAIN, chainOf(STAGES));
  fill(BASE_KEYS, STAGES.filter(s => s.kind === 'base').map(s => s.key));
  // O'tish foizlari barcha bosqichlar uchun (yashirilganlari ham — jadval ma'lumoti yo'qolmasin)
  const allChain = chainOf(all);
  fill(RATE_KEYS, [...allChain.slice(1), ...all.filter(s => s.kind === 'base').map(s => s.key)]);
  Object.keys(RATE_LABELS).forEach(k => { if (!BUILTIN_RATE_LABELS[k]) delete RATE_LABELS[k]; });
  Object.assign(RATE_LABELS, BUILTIN_RATE_LABELS);
  all.filter(s => s.custom).forEach(s => {
    DEFAULT_BENCH[s.key] = { ...GENERIC_BENCH, ...(s.bench || {}) };
  });
  // Zanjirdagi har bir o'tish nomi: «oldingi → keyingi» (qo'shilgan yoki olib tashlangan bosqichdan keyin ham to'g'ri)
  for (let i = 1; i < CHAIN.length; i++) {
    const up = STAGES.find(s => s.key === CHAIN[i - 1]), lo = STAGES.find(s => s.key === CHAIN[i]);
    if (lo.custom || up.custom || CHAIN[i - 1] !== allChain[allChain.indexOf(CHAIN[i]) - 1]) RATE_LABELS[CHAIN[i]] = `${up.label} → ${lo.label}`;
  }
  allChain.forEach(k => { if (!RATE_LABELS[k]) { const s = all.find(x => x.key === k); RATE_LABELS[k] = s ? s.label : k; } });
}

/* Biznes uchun faol bosqichlar: admin ro'yxati − shu biznesda o'chirilganlar (funnel.hidden) */
export function stagesOf(funnel) {
  const off = new Set(Array.isArray(funnel?.hidden) ? funnel.hidden : []);
  const stages = STAGES.filter(s => s.required || !off.has(s.key));
  return { stages, chain: chainOf(stages), base: stages.filter(s => s.kind === 'base').map(s => s.key) };
}
export const LEVELS = [
  { key: 'past', label: 'Past' },
  { key: 'ortacha', label: 'O‘rtacha' },
  { key: 'yaxshi', label: 'Yaxshi' },
];

// Boshlang'ich (taxminiy) qiymatlar, foizda. Bazadagi `benchmarks` jadvali ustun turadi.
export const GENERIC_BENCH = { past: 20, ortacha: 30, yaxshi: 40, ship: 55 }; // yangi bosqich uchun
export const DEFAULT_BENCH = {
  kliklar: { past: 1, ortacha: 2, yaxshi: 3, ship: 5 },
  qiziqish: { past: 15, ortacha: 25, yaxshi: 35, ship: 45 },
  murojaat: { past: 20, ortacha: 30, yaxshi: 40, ship: 50 },
  diagnostika: { past: 15, ortacha: 30, yaxshi: 45, ship: 60 },
  shartnoma: { past: 20, ortacha: 30, yaxshi: 40, ship: 55 },
  qayta: { past: 75, ortacha: 85, yaxshi: 92, ship: 97 },
  tavsiya: { past: 0.5, ortacha: 1.5, yaxshi: 3, ship: 5 },
};

setStageRegistry([]);

export const DEFAULT_USD_RATE = 12800; // so'm; «Voronka raqamlari» oynasida o'zgartiriladi
export const DAYS_IN_MONTH = 30;
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : d; };
const ceilE = x => Math.ceil(x - 1e-9); // 558/0.03 = 18600.000000000004 kabi xatolardan himoya

export function normBench(b) {
  const out = {};
  RATE_KEYS.forEach(k => {
    out[k] = {};
    ['past', 'ortacha', 'yaxshi', 'ship'].forEach(l => { out[k][l] = num(b?.[k]?.[l], (DEFAULT_BENCH[k] || GENERIC_BENCH)[l]); });
  });
  return out;
}

/* Bazadagi `funnel` JSON'ni (eski yozuvlarni ham) yagona ko'rinishga keltiradi */
export function funnelCfg(funnel) {
  const f = funnel || {};
  const vals = {}, labels = {};
  ALL_STAGES.forEach(s => {
    vals[s.key] = num(f.vals?.[s.key], 0); // kiritilmagan bosqich — 0 (namunaviy son emas)
    labels[s.key] = String(f.labels?.[s.key] || '').trim() || s.label;
  });
  return {
    vals, labels,
    students: num(f.students), capacity: num(f.capacity), price: num(f.price),
    // Reklama byudjeti: kiritilgan qiymat (adBudget) kunlik yoki oylik, so'm yoki dollarda bo'lishi mumkin.
    // Hisobda har doim OYLIK summa (kiritilgan valyutada) ishlatiladi.
    adBudgetRaw: num(f.adBudget), adPeriod: f.adPeriod === 'day' ? 'day' : 'month',
    adCurrency: f.adCurrency === 'USD' ? 'USD' : 'UZS', usdRate: num(f.usdRate) || DEFAULT_USD_RATE,
    adBudget: num(f.adBudget) * (f.adPeriod === 'day' ? DAYS_IN_MONTH : 1),
    target: f.target && typeof f.target === 'object' ? f.target : null,
    hidden: Array.isArray(f.hidden) ? f.hidden : [],
    ...stagesOf(f),
  };
}

/* Jami sotuv: reklamadan shartnoma + qayta sotuv (qaytgan eski mijozlar) + tavsiya orqali kelganlar */
export const totalSales = v => (v.shartnoma || 0) + (v.qayta || 0) + (v.tavsiya || 0);

/* Hozirgi o'tish ulushlari (0..1); hisoblab bo'lmasa null */
export function currentRates(vals, students, chain = CHAIN, base = BASE_KEYS) {
  const r = {};
  for (let i = 1; i < chain.length; i++) {
    const up = vals[chain[i - 1]] || 0;
    r[chain[i]] = up > 0 ? (vals[chain[i]] || 0) / up : null;
  }
  base.forEach(k => { r[k] = students > 0 ? (vals[k] || 0) / students : null; });
  return r;
}

/* Mezonlar balining o'zgarishi → -1..1 oralig'idagi siljish.
   +1: barcha mezonlar bajarildi (qolgan bo'shliq to'liq yopildi), -1: hammasi yo'qoldi. */
export function progress(sBase = 0, s = 0) {
  if (s > sBase) return sBase < 1 ? (s - sBase) / (1 - sBase) : 0;
  if (s < sBase) return sBase > 0 ? (s - sBase) / sBase : 0;
  return 0;
}

/* Foizni siljitish: o'sishda «yaxshi» darajagacha (undan oshmaydi), pasayishda «past» darajagacha */
export function shiftRate(cur, b, p) {
  if (cur == null || !p) return cur;
  if (p > 0) {
    const good = b.yaxshi / 100;
    return cur >= good ? cur : cur + (good - cur) * p;
  }
  const low = cur > b.past / 100 ? b.past / 100 : cur * 0.5;
  return cur + (cur - low) * p;
}

/* «Hozirgi holat + o'zgarishlar»: mezonlar yaxshilangan sari har bir bosqich SONI hozirgi holatdan MAQSADGA
   (tv — «Taklif etilayotgan tizim» sonlari) qarab siljiydi:  yangi = hozirgi + (maqsad − hozirgi) × P.
   - Barcha mezonlar «HA» bo'lsa (P = 1) — son aynan maqsadga teng bo'ladi.
   - Maqsad hozirgidan past bo'lgan bosqich («yetarli») o'zgarmaydi — yaxshilanish sonni kamaytirmaydi.
   - Reklama voronkasida P — shu bosqich va undan yuqoridagi barcha bosqichlar siljishining o'rtachasi,
     shuning uchun yuqoridagi yaxshilanish (masalan qamrov) pastki bosqichlarga ham qisman o'tadi.
   - Mezonlar yomonlashsa (P < 0) son kamayadi, ko'pi bilan yarmigacha. */
export function simulate(cfg, bench, sBase, sNow, tv) {
  const { vals } = cfg;
  const move = (k, P) => {
    const v0 = vals[k] || 0;
    return P >= 0 ? v0 + Math.max(0, (tv[k] || 0) - v0) * P : v0 * (1 + 0.5 * P);
  };
  const out = {};
  let sum = 0;
  const chain = cfg.chain || CHAIN, base = cfg.base || BASE_KEYS;
  chain.forEach((k, i) => {
    sum += progress(sBase[k], sNow[k]);
    out[k] = move(k, sum / (i + 1));
  });
  base.forEach(k => { out[k] = move(k, progress(sBase[k], sNow[k])); });
  return out;
}

/* Maqsad kiritilmagan bo'lsa — barcha mezonlar joriy qilinganda kutiladigan o'sish: 3–5 barobar.
   Diagnostika bali qancha past bo'lsa, o'sish zaxirasi shuncha katta (0% → ×5, 100% → ×3). */
export function defaultMultiplier(score01) {
  const s = Math.min(1, Math.max(0, Number(score01) || 0));
  return Math.round((5 - 2 * s) * 10) / 10;
}

/* Maqsad hali kiritilmagan diagnostikalar uchun: hozirgi jami × (3–5), «Yaxshi» daraja */
/* Maqsad turi: 'monthly' — oyiga N ta sotuv (savdo); 'total' — butun davr uchun jami N ta (masalan maktabda
   cheklangan joylar soni). Voronka har doim OYLIK hisoblanadi: jami maqsad davr oylariga teng bo'linadi. */
export function goalMonths(t) { return Math.max(1, Math.round(num(t?.months, DEFAULT_MONTHS)) || DEFAULT_MONTHS); }
export function monthlyGoal(t) {
  const g = num(t?.goal);
  return t?.goalType === 'total' ? Math.ceil(g / goalMonths(t) - 1e-9) : g;
}

export function defaultTarget(vals, mult = 3) {
  return { goal: Math.max(1, Math.round(totalSales(vals) * mult)), level: 'yaxshi', locks: {}, rates: {}, confirmed: false, mult };
}

/* Ikki voronkaning vizual o'lchami (0,4..1) — jami sotuvga proporsional.
   Maqsad kiritilmagan bo'lsa hozirgi holat katta, taklif ixcham ko'rinadi. */
export function funnelScale(nowTotal, targetTotal, confirmed) {
  if (!confirmed) return { cur: 1, tgt: 0.62 };
  const mx = Math.max(nowTotal || 0, targetTotal || 0);
  if (!(mx > 0)) return { cur: 1, tgt: 1 };
  const k = v => Math.round((0.4 + 0.6 * Math.max(0, v) / mx) * 1000) / 1000;
  return { cur: k(nowTotal), tgt: k(targetTotal) };
}

/* «Taklif etilayotgan tizim»: maqsad shartnoma sonidan pastdan yuqoriga (teskari voronka).
   t = {goal, level, locks:{bosqich: son}, rates:{o'tish: foiz}}
   - locks: qo'lda kiritilgan (qulflangan) sonlar;
   - rates: qo'lda kiritilgan o'tish foizlari (yuqoridagi son qulflangan bo'lsa e'tiborga olinmaydi). */
export function computeTarget(t, bench, students, curVals, chain = CHAIN, base = BASE_KEYS) {
  const lv = t.level || 'yaxshi';
  const locks = t.locks || {}, manual = t.rates || {};
  const has = k => locks[k] != null && locks[k] !== '';
  const rate = k => num(manual[k] != null && manual[k] !== '' ? manual[k] : bench[k][lv]) / 100;
  const values = {}, rates = {}, derived = {};

  // Tavsiya: mavjud mijozlar ulushi; mijozlar soni yo'q bo'lsa hozirgi qiymat qoladi. Bosqich o'chirilgan bo'lsa — 0
  if (!base.includes('tavsiya')) { values.tavsiya = 0; rates.tavsiya = null; }
  else if (has('tavsiya')) { values.tavsiya = num(locks.tavsiya); rates.tavsiya = students > 0 ? values.tavsiya / students : null; derived.tavsiya = true; }
  else if (students > 0) {
    // jadval foizi bo'yicha, lekin hozirgidan kam emas (maqsad hozirgi tavsiyalarni kamaytirmaydi)
    values.tavsiya = Math.max(Math.round(students * rate('tavsiya')), Math.round(num(curVals?.tavsiya)));
    rates.tavsiya = values.tavsiya / students;
  }
  else { rates.tavsiya = null; values.tavsiya = Math.round(num(curVals?.tavsiya)); }
  // Qayta sotuv: qo'lda kiritiladi, kiritilmasa hozirgi qiymat qoladi
  values.qayta = !base.includes('qayta') ? 0 : has('qayta') ? num(locks.qayta) : Math.round(num(curVals?.qayta));
  rates.qayta = null;
  // Reklamadan kerak bo'ladigan shartnoma = maqsad − tavsiya − qayta sotuv
  values.shartnoma = has('shartnoma') ? num(locks.shartnoma) : Math.max(0, monthlyGoal(t) - values.tavsiya - values.qayta);
  for (let i = chain.length - 1; i >= 1; i--) {
    const low = chain[i], up = chain[i - 1];
    if (has(up)) {
      values[up] = num(locks[up]);
      rates[low] = values[up] > 0 ? values[low] / values[up] : null;
      derived[low] = true; // foiz qulflangan sondan kelib chiqadi
    } else {
      rates[low] = rate(low);
      values[up] = rates[low] > 0 ? ceilE(values[low] / rates[low]) : 0;
    }
  }
  return { values, rates, derived, total: values.shartnoma + values.qayta + values.tavsiya, level: lv };
}

export const DEFAULT_MONTHS = 3;

/* Talab etiladigan reklama byudjeti tavsiyasi.
   Qamrov byudjetga proporsional deb olinadi: kerakli byudjet = hozirgi byudjet × (kerakli qamrov / hozirgi qamrov). */
export function budgetAdvice(cfg, values, months) {
  const top = (cfg.chain || CHAIN)[0]; // qamrov — zanjirning eng yuqori bosqichi
  const cur = cfg.vals[top] || 0, need = values[top] || 0;
  const out = { curReach: cur, needReach: need, months, known: cfg.adBudget > 0 && cur > 0, enough: cur >= need };
  if (!out.known) return out;
  out.current = cfg.adBudget;
  out.factor = need / cur;
  out.monthly = out.enough ? cfg.adBudget : Math.ceil(cfg.adBudget * out.factor);
  out.extraMonthly = out.monthly - cfg.adBudget;
  out.total = out.monthly * months;
  out.daily = out.monthly / DAYS_IN_MONTH;
  return out;
}

/* Foiz (0..100) soha jadvaliga nisbatan qanchalik real */
export function rateStatus(pct, b) {
  if (pct == null) return null;
  const p = Math.round(pct * 100) / 100;
  if (p <= b.ortacha) return 'ok';
  if (p <= b.yaxshi) return 'warn';
  if (p <= b.ship) return 'hard';
  return 'bad';
}
export const STATUS_TXT = {
  ok: { icon: '🟢', text: 'Erishsa bo‘ladi' },
  warn: { icon: '🟡', text: 'Tizim kerak, lekin mumkin' },
  hard: { icon: '🟠', text: 'Juda qiyin' },
  bad: { icon: '🔴', text: 'Real emas' },
};

const fmtInt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fmtP = p => String(Math.round(p * 100) / 100).replace('.', ',') + '%';

/* «🎯 Maqsad» oynasi va Dashboard uchun to'liq hisobot: qatorlar holati va ogohlantirishlar */
export function targetReport(cfg, bench, t) {
  const chain = cfg.chain || CHAIN, base = cfg.base || BASE_KEYS;
  const res = computeTarget(t, bench, cfg.students, cfg.vals, chain, base);
  const locks = t.locks || {}, manual = t.rates || {};
  const isLocked = k => locks[k] != null && locks[k] !== '';
  const rows = (cfg.stages || STAGES).map(s => {
    const k = s.key;
    const cur = cfg.vals[k] || 0, need = res.values[k] || 0;
    const hasRate = chain.indexOf(k) > 0 || k === 'tavsiya';
    const ratePct = hasRate && res.rates[k] != null ? res.rates[k] * 100 : null;
    const st = hasRate ? rateStatus(ratePct, bench[k]) : null;
    const sufficient = cur >= need && need > 0;
    return {
      key: k, stage: s, label: cfg.labels[k], cur, need, ratePct, rateStatus: st, sufficient,
      reserve: sufficient ? cur - need : 0,
      locked: isLocked(k),
      rateManual: hasRate && !res.derived[k] && manual[k] != null && manual[k] !== '',
      rateDerived: !!res.derived[k],
    };
  });

  const warnings = [];
  const curTotal = totalSales(cfg.vals);
  rows.forEach(r => {
    if (r.rateStatus === 'bad') warnings.push({ level: 'bad', text: `${RATE_LABELS[r.key]}: ${fmtP(r.ratePct)} — real emas (ship ${fmtP(bench[r.key].ship)}).` });
  });
  for (let i = 1; i < chain.length; i++) {
    if (res.values[chain[i]] > res.values[chain[i - 1]]) {
      warnings.push({ level: 'bad', text: `Xato: «${cfg.labels[chain[i]]}» (${fmtInt(res.values[chain[i]])}) undan yuqoridagi «${cfg.labels[chain[i - 1]]}» (${fmtInt(res.values[chain[i - 1]])}) dan katta bo‘la olmaydi.` });
    }
  }
  if (!cfg.students) warnings.push({ level: 'warn', text: 'Hozirgi mijozlar (o‘quvchilar) soni kiritilmagan — tavsiya hisoblanmaydi (hozirgi qiymat qoladi). «✏️ Voronka raqamlari» oynasida kiriting.' });
  const extraRevenue = cfg.price > 0 ? (res.total - curTotal) * cfg.price : null;
  const months = goalMonths(t);
  const budget = budgetAdvice(cfg, res.values, months);
  return { ...res, rows, warnings, curTotal, extraRevenue, months, budget, stepPerMonth: (res.total - curTotal) / months,
    goalType: t.goalType === 'total' ? 'total' : 'monthly', periodTotal: res.total * months };
}

/* Pul summasi: kiritilgan valyutada, qavs ichida ikkinchi valyutada */
export function fmtMoney(amount, cfg, both = true) {
  const usd = cfg.adCurrency === 'USD';
  const main = fmtInt(amount) + (usd ? ' $' : ' so‘m');
  if (!both || !(cfg.usdRate > 0)) return main;
  const other = usd ? fmtInt(amount * cfg.usdRate) + ' so‘m' : fmtInt(amount / cfg.usdRate) + ' $';
  return `${main} (≈ ${other})`;
}

/* Ichki tizim (jarayonlar, CRM, skript, jamoa) yaxshilangani sari bir xil natija uchun kamroq reklama kerak bo'ladi:
   to'liq joriy qilinganda byudjet 50% gacha qisqaradi (chiziqli: 20% yaxshilanish ≈ 10%, 100% ≈ 50%). */
export const MAX_BUDGET_SAVING = 0.5;
export function budgetSaving(sBase, sNow) {
  const p = Math.max(0, progress(sBase, sNow));
  return { progress: p, share: MAX_BUDGET_SAVING * p };
}
