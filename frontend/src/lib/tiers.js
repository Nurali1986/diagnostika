// Diagnostika tariflari: har bir tarifda nechta savol beriladi.
// Savollar bloklarga og'irligiga qarab taqsimlanadi (har bir blokdan kamida bittadan), blok ichida eng muhimlari (og'irligi katta) olinadi.
// Savol ID'lari o'zgarmaydi — tarif oshirilsa, avval berilgan javoblar saqlanib qoladi.
import { getQuestions } from './model.js';

export const TIERS = [
  { key: 'free', name: 'Ekspress', cjm: 20, ejm: 15, price: 'Bepul', note: 'Eng muhim savollar — tezkor holat' },
  { key: 'standart', name: 'Standart', cjm: 100, ejm: 70, price: '$50', note: 'Asosiy jarayonlar bo‘yicha chuqur tahlil' },
  { key: 'toliq', name: 'To‘liq', cjm: Infinity, ejm: Infinity, price: '$100', note: 'Barcha CJM va EJM mezonlari' },
  { key: 'premium', name: 'To‘liq + konsultatsiya', cjm: Infinity, ejm: Infinity, price: 'Kelishuv asosida', note: 'To‘liq diagnostika va mutaxassis bilan jonli konsultatsiya', consult: true },
];
export const tierOf = key => TIERS.find(t => t.key === key) || null;
// Tarif belgilanmagan biznes (konsalting jamoasi yaratgan) — barcha savollar
export const isLimited = key => { const t = tierOf(key); return !!t && Number.isFinite(t.cjm); };

/* Ro'yxatdan N ta savol: bloklarga og'irlik yig'indisiga proporsional (eng katta qoldiq usuli), blok ichida og'irligi bo'yicha */
export function pickQuestions(qs, n) {
  if (!Number.isFinite(n) || n >= qs.length) return qs;
  const blocks = [...new Set(qs.map(q => q.block.id))];
  const wsum = id => qs.filter(q => q.block.id === id).reduce((a, q) => a + (q.w || 1), 0);
  const total = blocks.reduce((a, id) => a + wsum(id), 0);
  const size = id => qs.filter(q => q.block.id === id).length;
  // har bir blokka kamida 1 ta (savollar soni bloklardan kam bo'lsa — og'irligi katta bloklarga)
  const base = n >= blocks.length ? 1 : 0;
  const rest = n - base * blocks.length;
  const raw = blocks.map(id => ({ id, exact: (wsum(id) / total) * rest }));
  raw.forEach(r => { r.q = Math.min(size(r.id), base + Math.floor(r.exact)); r.frac = r.exact - Math.floor(r.exact); });
  let left = n - raw.reduce((a, r) => a + r.q, 0);
  const order = [...raw].sort((a, b) => b.frac - a.frac || wsum(b.id) - wsum(a.id));
  while (left > 0) {
    const r = order.find(x => x.q < size(x.id));
    if (!r) break;
    r.q++; left--; r.frac = -1; order.sort((a, b) => b.frac - a.frac || wsum(b.id) - wsum(a.id));
  }
  const chosen = new Set();
  raw.forEach(r => {
    qs.map((q, i) => ({ q, i })).filter(x => x.q.block.id === r.id)
      .sort((a, b) => (b.q.w || 0) - (a.q.w || 0) || a.i - b.i).slice(0, r.q).forEach(x => chosen.add(x.q.id));
  });
  return qs.filter(q => chosen.has(q.id));
}

const cache = new Map();
export function tierQuestions(kind, ind, tier) {
  const t = tierOf(tier), all = getQuestions(kind, ind);
  if (!t || !Number.isFinite(t[kind])) return all;
  const k = `${kind}|${ind}|${tier}|${all.length}`;
  if (!cache.has(k)) cache.set(k, pickQuestions(all, t[kind]));
  return cache.get(k);
}
// Biznesning tarifiga mos savollar (Dashboard, ballar, progress shu ro'yxatdan hisoblanadi)
export const questionsFor = (diag, kind) => tierQuestions(kind, (diag?.[kind] || {}).ind, diag?.tier);
export const resetTierCache = () => cache.clear();
