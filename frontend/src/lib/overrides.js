// Savollar muharriri: admin kiritgan o'zgarishlarni kod ichidagi savollar ustiga qo'yadi.
// Sahifa ochilganda BIR MARTA, savollar ishlatilishidan oldin chaqiriladi (main.jsx).
// Savol ID'lari joylashuvga bog'liq (blok-kichikblok-tartib), shuning uchun yangi savollar faqat OXIRIGA qo'shiladi
// va hech narsa o'chirilmaydi — eski javoblar siljib ketmaydi.

// Asosiy to'plam (scope: core) yoki soha moduli (scope: module) ichidagi kichik bloklar ro'yxati
export function subsAt(d, loc) {
  if (loc.scope === 'module') return d.MODULES[loc.ind]?.subs || null;
  const core = d.CORE_BY_IND[loc.ind] || d.CORE_BY_IND.universal;
  return core.find(b => b.id === loc.block)?.subs || null;
}

/* Xizmatlarning standart narxi: rahbar kiritgan narx dastur ichidagi boshlang'ich narx (p0) o'rniga qo'yiladi.
   map: {«cjm:SRV_X»: narx}. Qayta chaqirish xavfsiz — har safar boshlang'ich narxdan boshlanadi. */
export function applyServicePrices(DATA, map) {
  const M = map || {};
  for (const kind of ['cjm', 'ejm']) {
    for (const [k, s] of Object.entries(DATA[kind].SERVICES)) {
      if (s.p0 === undefined) { s.p0 = s.p; s.src0 = s.src; }
      const raw = M[kind + ':' + k], v = Number(raw);
      const own = raw != null && raw !== '' && Number.isFinite(v) && v >= 0;
      s.p = own ? v : s.p0;
      s.src = own ? 1 : s.src0; // qo'lda tasdiqlangan narx — «taxminiy» izohi kerak emas
    }
  }
}

export function applyOverrides(DATA, list) {
  for (const o of list || []) {
    const d = DATA[o.kind];
    if (!d) continue;
    const L = o.loc || {}, D = o.data || {};
    try {
      if (o.op === 'addblock') {
        const block = { id: D.id, name: D.name, em: D.em || '📋', c: D.c || '#2F62EE', subs: [], custom: true };
        // Yangi blok barcha asosiy to'plamlarga qo'shiladi (bitta obyekt — keyingi qo'shimchalar hammasida ko'rinadi)
        new Set(Object.values(d.CORE_BY_IND)).forEach(core => { if (!core.some(b => b.id === block.id)) core.push(block); });
        continue;
      }
      const subs = subsAt(d, L);
      if (!subs) continue;
      if (o.op === 'addsub') {
        subs.push({ s: D.s, rc: D.rc || D.s, im: D.im || '', so: D.so || '', dl: D.dl || '', kpi: D.kpi || '', ow: D.ow || 'Direktor',
          dy: D.dy || 30, ef: D.ef || 3, ip: D.ip || 3, srv: D.srv || '', q: [], custom: true });
      } else if (o.op === 'addq') {
        subs[L.si]?.q.push([D.text, D.w, D.why || '']);
      } else if (o.op === 'edit') {
        const q = subs[L.si]?.q[L.qi];
        if (q) { q[0] = D.text; q[1] = D.w; q[2] = D.why || ''; }
      }
    } catch (e) { console.error('Savol o‘zgarishini qo‘llab bo‘lmadi', o, e); }
  }
}
