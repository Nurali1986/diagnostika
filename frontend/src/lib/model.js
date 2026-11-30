// Hisoblash modeli: savollar ro'yxati, ball, va voronka (funnel) simulyatsiyasi.
import * as CJM from '../data/cjm.js';
import * as EJM from '../data/ejm.js';

export const DATA = { cjm: CJM, ejm: EJM };
export const VAL = { 'HA': 1, 'QISMAN': 0.5, "YO'Q": 0, 'BILMAYMAN': 0, 'N/A': null };
export const ANSWERS = ['HA', 'QISMAN', "YO'Q", 'BILMAYMAN', 'N/A'];

/* ---------- Savollar ---------- */
export function getBlocks(kind, ind = 'universal') {
  const d = DATA[kind];
  const core = d.CORE_BY_IND[ind] || d.CORE_BY_IND.universal;
  const b = [...core];
  const m = d.MODULES[ind];
  if (m) b.push({ id: 'IND', name: m.name, em: m.em, c: '#00A9B5', subs: m.subs, ind: true });
  return b;
}

const qCache = new Map();
// Savollar tarkibi o‘zgarganda (admin o‘zgarishlari qo‘llangach) keshni tozalaydi
export const resetQuestions = () => qCache.clear();
export function getQuestions(kind, ind = 'universal') {
  const key = kind + '|' + ind;
  if (!qCache.has(key)) {
    const out = [];
    getBlocks(kind, ind).forEach(b => b.subs.forEach((sb, si) => sb.q.forEach((q, qi) => {
      out.push({ id: `${b.id}-${si}-${qi}`, kind, block: b, sub: sb, subKey: `${b.id}-${si}`, text: q[0], w: q[1], why: q[2] || '' });
    })));
    qCache.set(key, out);
  }
  return qCache.get(key);
}

/* Asl javoblar ustiga simulyatsiya javoblarini qo'yadi */
export function effAns(ans, sim) {
  ans = ans || {};
  if (!sim || !Object.keys(sim).length) return ans;
  const out = { ...ans };
  for (const id in sim) out[id] = { ...(ans[id] || {}), v: sim[id] };
  return out;
}

/* Og'irlikli ball (eski instrumentdagi formula bilan bir xil) */
export function scoreOf(list, ans) {
  let num = 0, den = 0, answered = 0, na = 0;
  list.forEach(q => {
    const a = ans[q.id];
    if (!a || !a.v) return;
    answered++;
    if (a.v === 'N/A') { na++; return; }
    num += (VAL[a.v] || 0) * q.w; den += q.w;
  });
  return { pct: den ? Math.round(num / den * 1000) / 10 : 0, answered, na, total: list.length, den };
}

/* ---------- Voronka ---------- */
// Hisob-kitobning o'zi funnel.js da; bu yerda — qaysi mezon qaysi o'tish foiziga ta'sir qilishi.
export { STAGES, funnelCfg, totalSales } from './funnel.js';
import { STAGES } from './funnel.js';

// CJM sub-bloklari qaysi o'tish foiziga qanchalik ta'sir qiladi (ulush).
// xabardorlik — qamrov (ko'rganlar soni); qolgan kalitlar — o'tish kiradigan bosqich:
// kliklar = «ko'rgan → sahifaga kirgan» foizi va h.k.
export const CJM_DRIVERS = {
  'B03-0': { xabardorlik: 0.5, kliklar: 0.5 },               // Marketing strategiyasi
  'B03-1': { kliklar: 0.5, qiziqish: 0.5 },                  // Mijoz va raqobat tahlili
  'B03-2': { xabardorlik: 0.7, kliklar: 0.3 },               // Instagram
  'B03-3': { xabardorlik: 0.7, kliklar: 0.3 },               // Telegram
  'B03-4': { xabardorlik: 0.3, kliklar: 0.3, qiziqish: 0.4 },// Veb-sayt
  'B03-5': { xabardorlik: 0.7, kliklar: 0.3 },               // Google Maps
  'B03-6': { xabardorlik: 0.8, kliklar: 0.2 },               // YouTube va video
  'B03-7': { xabardorlik: 0.8, kliklar: 0.2 },               // Reklama va PR
  'B04-0': { qiziqish: 0.6, murojaat: 0.4 },                 // Ijtimoiy dalil
  'B04-1': { qiziqish: 0.6, murojaat: 0.4 },                 // Ekspertlik va shaffoflik
  'B05-0': { murojaat: 0.6, diagnostika: 0.4 },              // Lidlarni qabul qilish
  'B05-1': { diagnostika: 0.5, shartnoma: 0.5 },             // CRM va sotuv voronkasi
  'B05-2': { diagnostika: 0.6, shartnoma: 0.4 },             // Skript va muloqot
  'B05-3': { shartnoma: 1 },                                 // Tijorat taklifi va follow-up
  'B05-4': { shartnoma: 1 },                                 // Sotuv nazorati va prognoz
  'B06-0': { shartnoma: 0.5, qayta: 0.5 },                   // CJM hujjati
  'B06-1': { diagnostika: 0.3, shartnoma: 0.3, qayta: 0.4 }, // Bosqichlar bo'yicha tajriba
  'B07-0': { qayta: 1 }, 'B07-1': { qayta: 1 }, 'B07-2': { qayta: 1 }, // Retention
  'B08-0': { tavsiya: 1 },                                   // Tavsiya va NPS
  'B09-0': { qayta: 1 }, 'B09-1': { qayta: 1 },              // SOP va sifat nazorati
  'B11-2': { murojaat: 1 },                                  // Omnikanal muloqot
};
// EJM (jamoa) faqat «tashrif → shartnoma» va qolish foiziga, 30% ulush bilan ta'sir qiladi
export const EJM_SHARE = { shartnoma: 0.3, qayta: 0.3 };

export function driversOf(q) {
  if (q.kind === 'cjm') return CJM_DRIVERS[q.subKey] || null;
  return q.block.id === 'IND' ? null : EJM_SHARE;
}

/* Har bir bosqich uchun 0..1 oralig'idagi tayyorlik bali.
   Javob berilmagan mezon 0 deb olinadi, N/A hisobdan chiqariladi. */
export function stageScores(cjmQ, cjmAns, ejmQ, ejmAns, allYes = false) {
  const nc = {}, dc = {}, ne = {}, de = {};
  STAGES.forEach(s => { nc[s.key] = dc[s.key] = ne[s.key] = de[s.key] = 0; });
  const valOf = a => {
    if (a && a.v === 'N/A') return null;
    if (allYes) return 1;
    return a && a.v ? (VAL[a.v] || 0) : 0;
  };
  for (const q of cjmQ) {
    const d = CJM_DRIVERS[q.subKey];
    if (!d) continue;
    const v = valOf(cjmAns[q.id]);
    if (v === null) continue;
    for (const k in d) { const w = q.w * d[k]; nc[k] += w * v; dc[k] += w; }
  }
  // EJM har doim hisobga olinadi (javob berilmagan = 0), aks holda birinchi EJM javobi
  // kiritilganda ball sakrab pasayib ketadi.
  for (const q of ejmQ) {
    if (q.block.id === 'IND') continue;
    const v = valOf(ejmAns[q.id]);
    if (v === null) continue;
    for (const k in EJM_SHARE) { ne[k] += q.w * v; de[k] += q.w; }
  }
  const s = {};
  STAGES.forEach(({ key }) => {
    const sc = dc[key] ? nc[key] / dc[key] : null;
    const se = de[key] ? ne[key] / de[key] : null;
    const e = EJM_SHARE[key] || 0;
    if (sc !== null && se !== null) s[key] = (1 - e) * sc + e * se;
    else s[key] = sc !== null ? sc : (se !== null ? se : 0);
  });
  STAGES.filter(st => st.custom).forEach(st => {
    const peers = STAGES.filter(x => x.group === st.group && !x.custom).map(x => s[x.key]);
    s[st.key] = peers.length ? peers.reduce((a, v) => a + v, 0) / peers.length : 0;
  });
  return s;
}

/* ---------- Format ---------- */
export function fmtNum(n) {
  if (!Number.isFinite(n)) return '—';
  // Odamlar soni — har doim butun son
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
export function deltaPct(now, base) {
  if (!base) return now ? Infinity : 0;
  return (now / base - 1) * 100;
}
export function fmtDelta(p) {
  if (!Number.isFinite(p)) return '+∞';
  const a = Math.abs(p);
  const t = a >= 100 ? Math.round(a) : a >= 10 ? a.toFixed(1) : a.toFixed(2);
  return (p > 0 ? '+' : '−') + String(t).replace('.', ',') + '%';
}
export function pctOf(val, base) {
  if (!base) return '';
  const p = val / base * 100;
  return (p >= 10 ? p.toFixed(1) : p >= 1 ? p.toFixed(2) : p.toFixed(3)).replace('.', ',') + '%';
}
export const pcolor = p => p <= 40 ? '#F0384B' : p <= 60 ? '#F5A524' : p <= 80 ? '#2F62EE' : '#15B67A';

/* Qisqa «+N» ko'rinishi: 10 dan kichik kasr sonlar bitta kasr xonasi bilan */
export function fmtAdd(d) {
  const a = Math.abs(d);
  const t = a >= 10 || Math.abs(a - Math.round(a)) < 0.05 ? String(Math.round(a)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : a.toFixed(1).replace('.', ',');
  return (d < 0 ? '− ' : '+ ') + t;
}

/* Ichki tizim bali (0..1): berilgan CJM sub-bloklari (70%) va EJM (30%). Javob berilmagan = 0, N/A hisobga kirmaydi. */
export function internalScore(cjmQ, cjmAns, ejmQ, ejmAns, subKeys) {
  const part = (qs, ans) => {
    let n = 0, d = 0;
    for (const q of qs) { const a = ans[q.id]; if (a && a.v === 'N/A') continue; n += q.w * (a && a.v ? (VAL[a.v] || 0) : 0); d += q.w; }
    return d ? n / d : null;
  };
  const c = part(cjmQ.filter(q => subKeys.includes(q.subKey)), cjmAns);
  const e = part(ejmQ.filter(q => q.block.id !== 'IND'), ejmAns);
  if (c != null && e != null) return 0.7 * c + 0.3 * e;
  return c != null ? c : e != null ? e : 0;
}
