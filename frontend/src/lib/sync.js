// Serverga faqat O'ZGARGAN qismlarni yuborish: bir vaqtda ishlayotgan xodimlar bir-birining javobini o'chirmaydi.
// diffDiag(avvalgi, hozirgi) → PATCH tanasi yoki null (o'zgarish yo'q).
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

export function diffDiag(prev, next) {
  const out = {};
  const put = (group, col, key, val) => { ((out[group] ||= {})[col] ||= {})[key] = val; };
  for (const col of ['cjm', 'ejm', 'funnel', 'sim', 'ssp', 'pm', 'fin', 'mkt']) {
    const a = obj(prev[col]), b = obj(next[col]);
    if (a === b) continue;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if ((col === 'cjm' || col === 'ejm') && k === 'ans') continue; // javoblar — alohida, savolma-savol
      if (same(a[k], b[k])) continue;
      if (b[k] === undefined) ((out.unset ||= {})[col] ||= []).push(k);
      else put('set', col, k, b[k]);
    }
    if (col === 'cjm' || col === 'ejm') {
      const x = obj(a.ans), y = obj(b.ans);
      if (x !== y) for (const q of new Set([...Object.keys(x), ...Object.keys(y)])) {
        if (same(x[q], y[q])) continue;
        put('ans', col, q, y[q] === undefined ? null : y[q]);
      }
    }
  }
  for (const col of ['prices', 'contract']) {
    if (next[col] !== undefined && !same(prev[col], next[col])) out[col] = next[col];
  }
  return Object.keys(out).length ? out : null;
}
