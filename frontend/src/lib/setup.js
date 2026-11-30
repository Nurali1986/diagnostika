// Kompaniya profili va yo'nalish — CJM va EJM uchun UMUMIY.
// Ular ikkala diagnostika holatiga (diag.cjm / diag.ejm) bir xil yoziladi, shunda audit, hisobot va
// chop etish mexanizmi (legacyEngine) avvalgidek ishlayveradi.
import { INDUSTRIES } from '../data/cjm.js';
import { INDUSTRIES as EJM_INDUSTRIES } from '../data/ejm.js';

export { INDUSTRIES };

export const today = () => new Date().toISOString().slice(0, 10);

export const PROFILE_DEFAULT = {
  name: '', industry: '', model: 'B2C', products: '', years: '', staff: '', branches: '', region: '',
  clients: '', revenue: '', check: '', channels: '', crm: 'Yo‘q', erp: 'Yo‘q', pains: '', goal: '',
  date: '', auditor: 'Tizim Markaz',
};

// EJM'da soha moduli faqat ayrim yo'nalishlar uchun bor; qolganlarida umumiy chuqur audit ishlatiladi
export function indFor(kind, ind) {
  const k = ind || 'universal';
  if (kind === 'ejm') return EJM_INDUSTRIES.some(i => i.k === k) ? k : 'universal';
  return INDUSTRIES.some(i => i.k === k) ? k : 'universal';
}

export function sharedProfile(diag) {
  const p = (diag.cjm || {}).profile || (diag.ejm || {}).profile || {};
  const out = { ...PROFILE_DEFAULT, date: today(), ...p };
  if (!(out.name || '').trim()) out.name = diag.name || '';
  return out;
}

// Tanlangan yo'nalish (CJM ro'yxati to'liq, shuning uchun u asosiy)
export function sharedInd(diag) {
  return indFor('cjm', (diag.cjm || {}).ind || (diag.ejm || {}).ind);
}

export const hasProfile = diag => !!(((diag.cjm || {}).profile || (diag.ejm || {}).profile || {}).name || '').trim();

// Ikkala diagnostika holatiga yoziladigan patch
export function setupPatch(diag, { profile, ind }) {
  const patch = {};
  ['cjm', 'ejm'].forEach(kind => {
    const st = { ...(diag[kind] || {}) };
    if (profile) st.profile = { ...profile };
    if (ind) {
      const k = indFor(kind, ind);
      if (st.ind !== k) { st.ind = k; st.curBlock = 'B01'; }
    }
    patch[kind] = st;
  });
  return patch;
}
