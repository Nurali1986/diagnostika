// Emoji o'rniga chiziqli SVG ikonkalar. Tashqi kutubxonasiz: har bir ikonka 24×24 katakda chizilgan.
// Emoji matnda (kod, ma'lumotlar, admin kiritgan belgilar) qolaveradi — ekranga chiqarishda ikonkaga almashtiriladi:
//   - React matnlari: iconjsx/jsx-runtime.js (barcha JSX shu orqali o'tadi);
//   - HTML satrlar (eski audit mexanizmi, hisobotlar): replaceHtml() va watchIcons().
const p = d => `<path d="${d}"/>`;
const c = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const r = (x, y, w, h, rx = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;

export const ICONS = {
  target: c(12, 12, 9.5) + c(12, 12, 5.5) + c(12, 12, 1.5),
  printer: p('M6 9V3h12v6') + p('M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2') + r(6, 14, 12, 7, 1),
  chart: p('M3 21h18') + p('M6 21V11') + p('M12 21V4') + p('M18 21v-7'),
  pencil: p('M12 20h9') + p('M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'),
  clipboard: r(8, 2, 8, 4, 1) + p('M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2') + p('M9 12h6M9 16h6'),
  alert: p('M12 3 2 20h20Z') + p('M12 10v4') + p('M12 17h.01'),
  trash: p('M3 6h18') + p('M8 6V4h8v2') + p('M6 6l1 14h10l1-14') + p('M10 11v5M14 11v5'),
  search: c(11, 11, 7) + p('m21 21-4.3-4.3'),
  trendUp: p('M3 17l6-6 4 4 8-8') + p('M15 7h6v6'),
  trendDown: p('M3 7l6 6 4-4 8 8') + p('M15 17h6v-6'),
  megaphone: p('M3 11v2a1 1 0 0 0 1 1h3l8 5V5L7 10H4a1 1 0 0 0-1 1Z') + p('M19 9a4 4 0 0 1 0 6'),
  compass: c(12, 12, 9.5) + p('m16 8-2.5 5.5L8 16l2.5-5.5Z'),
  gear: c(12, 12, 3) + c(12, 12, 7) + p('M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1'),
  coins: c(9, 9, 6) + p('M15.6 9.2A6 6 0 1 1 9.2 15.6') + p('M7.5 9h3M9 7.5v3'),
  banknote: r(2, 6, 20, 12) + c(12, 12, 2.5) + p('M6 12h.01M18 12h.01'),
  receipt: p('M5 3v18l2.5-1.5L10 21l2-1.5 2 1.5 2.5-1.5L19 21V3Z') + p('M9 8h6M9 12h6'),
  users: c(9, 8, 3.5) + p('M2.5 20a6.5 6.5 0 0 1 13 0') + p('M16 4.5a3.5 3.5 0 0 1 0 7') + p('M18 14a6 6 0 0 1 3.5 6'),
  user: c(12, 8, 4) + p('M4 21a8 8 0 0 1 16 0'),
  refresh: p('M3 12a9 9 0 0 1 15.5-6.3L21 8') + p('M21 3v5h-5') + p('M21 12a9 9 0 0 1-15.5 6.3L3 16') + p('M3 21v-5h5'),
  gradcap: p('M2 9l10-5 10 5-10 5Z') + p('M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5') + p('M22 9v6'),
  calendar: r(3, 5, 18, 16) + p('M3 10h18M8 3v4M16 3v4'),
  bulb: p('M9 18h6M10 21h4') + p('M8.5 14.5a6 6 0 1 1 7 0c-.6.6-1 1.3-1 2.5h-5c0-1.2-.4-1.9-1-2.5Z'),
  arrowUpRight: p('M7 17 17 7') + p('M8 7h9v9'),
  star: p('M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z'),
  fileCheck: p('M6 3h8l4 4v14H6Z') + p('M14 3v4h4') + p('m9 14 2 2 4-4'),
  bot: r(4, 8, 16, 12) + p('M12 4v4') + c(12, 3, 1) + p('M9 13v2M15 13v2') + p('M2 14h2M20 14h2'),
  building: r(5, 3, 14, 18, 1) + p('M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2') + p('M10 21v-3h4v3'),
  rocket: p('M9 12c1-4 4-8 11-9-1 7-5 10-9 11Z') + p('M9 12H5l-2 3 4 1') + p('M12 15v4l3-2 1-4') + c(15, 9, 1.5),
  checkCircle: c(12, 12, 9.5) + p('m8 12 3 3 5-6'),
  message: p('M21 12a8 8 0 0 1-12 7l-5 1 1.3-4A8 8 0 1 1 21 12Z'),
  trophy: p('M8 4h8v6a4 4 0 0 1-8 0Z') + p('M8 6H4v1a4 4 0 0 0 4 4') + p('M16 6h4v1a4 4 0 0 1-4 4') + p('M12 14v4M8 21h8'),
  grid: r(4, 4, 7, 7, 1) + r(13, 4, 7, 7, 1) + r(4, 13, 7, 7, 1) + r(13, 13, 7, 7, 1),
  cone: p('M9.5 4h5L19 18H5Z') + p('M3 21h18') + p('M7.7 10h8.6M6.4 14h11.2'),
  video: r(3, 6, 14, 12) + p('M17 10l4-2v8l-4-2'),
  link: p('M10 8H7a4 4 0 0 0 0 8h3') + p('M14 8h3a4 4 0 0 1 0 8h-3') + p('M9 12h6'),
  key: c(8, 15, 4) + p('M11 12l9-9') + p('M17 6l3 3') + p('M14 9l2 2'),
  lock: r(5, 11, 14, 10) + p('M8 11V7a4 4 0 0 1 8 0v4'),
  briefcase: r(3, 7, 18, 13) + p('M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2') + p('M3 13h18'),
  shield: p('M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z'),
  utensils: p('M6 3v7a2 2 0 0 0 4 0V3') + p('M8 3v18') + p('M17 3v18') + p('M17 3c-3 1-3 7 0 9'),
  cart: c(9, 20, 1.5) + c(18, 20, 1.5) + p('M2 3h3l3 12h11l2-8H7'),
  factory: p('M3 21V10l6 4v-4l6 4V4h6v17Z'),
  wrench: p('M15 5a4 4 0 0 0-5 5L3 17l4 4 7-7a4 4 0 0 0 5-5l-3 3-3-1-1-3Z'),
  laptop: r(4, 5, 16, 11, 1) + p('M2 19h20'),
  medical: r(4, 4, 16, 16) + p('M12 8v8M8 12h8'),
  house: p('M3 11l9-8 9 8') + p('M5 10v10h14V10') + p('M10 20v-6h4v6'),
  truck: p('M2 6h11v10H2Z') + p('M13 9h5l3 3v4h-8Z') + c(6.5, 18, 2) + c(17, 18, 2),
  magnet: p('M5 4h4v8a3 3 0 0 0 6 0V4h4v8a7 7 0 0 1-14 0Z') + p('M5 8h4M15 8h4'),
  folder: p('M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z'),
  crown: p('M3 8l4 4 5-7 5 7 4-4-2 11H5Z'),
  file: p('M6 3h8l4 4v14H6Z') + p('M14 3v4h4') + p('M9 12h6M9 16h6'),
  phone: p('M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z'),
  contact: r(3, 5, 18, 14) + c(9, 11, 2) + p('M6 16a3 3 0 0 1 6 0') + p('M15 10h3M15 14h3'),
  eye: p('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z') + c(12, 12, 3),
  flask: p('M9 3h6') + p('M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3') + p('M7.5 15h9'),
  menu: p('M4 6h16M4 12h16M4 18h16'),
  triangle: p('M4 20V5l15 15Z') + p('M8 16v-2.5'),
  calculator: r(5, 3, 14, 18) + p('M8 7h8') + p('M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01'),
  logout: p('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4') + p('M16 17l5-5-5-5') + p('M21 12H9'),
  swap: p('M8 7l-5 5 5 5') + p('M16 7l5 5-5 5') + p('M3 12h18'),
  camera: r(3, 7, 18, 13) + c(12, 13.5, 3.5) + p('M8 7l2-3h4l2 3'),
  globe: c(12, 12, 9.5) + p('M2.5 12h19') + p('M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19'),
  play: p('M6 4l14 8-14 8Z'),
  send: p('M22 2 11 13') + p('M22 2l-7 20-4-9-9-4Z'),
  pin: p('M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12Z') + c(12, 10, 2.5),
  news: r(3, 4, 18, 16) + p('M7 8h6M7 12h10M7 16h10'),
  inbox: p('M3 13l3-8h12l3 8v6H3Z') + p('M3 13h5l1 3h6l1-3h5'),
  clock: c(12, 12, 9) + p('M12 7v5l3 2'),
  gift: r(3, 9, 18, 4, 1) + p('M5 13v8h14v-8') + p('M12 9v12') + p('M12 9c-2-5-7-3-4 0M12 9c2-5 7-3 4 0'),
  map: p('M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3Z') + p('M9 3v15M15 6v15'),
  mouse: r(7, 3, 10, 18, 5) + p('M12 7v4'),
  headphones: p('M4 14v-2a8 8 0 0 1 16 0v2') + r(3, 14, 4, 6, 1) + r(17, 14, 4, 6, 1),
  funnel: p('M3 4h18l-7 9v6l-4 2v-8Z'),
  sliders: p('M4 6h4M12 6h8M4 12h10M18 12h2M4 18h2M10 18h10') + c(10, 6, 2) + c(16, 12, 2) + c(8, 18, 2),
  landmark: p('M3 10l9-6 9 6') + p('M5 10v8M9 10v8M15 10v8M19 10v8') + p('M3 21h18'),
  sparkles: p('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z') + p('M19 16v4M17 18h4'),
  mail: r(3, 5, 18, 14) + p('M3 7l9 6 9-6'),
  box: p('M3 8l9-5 9 5v8l-9 5-9-5Z') + p('M3 8l9 5 9-5M12 13v8'),
  medal: c(12, 15, 5) + p('M9 3l3 6 3-6'),
  arrowDown: p('M4 5h6a6 6 0 0 1 6 6v8') + p('M11 15l5 5 5-5'),
  gem: p('M6 3h12l4 6-10 12L2 9Z') + p('M2 9h20') + p('M12 21 8 9l4-6 4 6Z'),
  dot: '<circle cx="12" cy="12" r="6.5" fill="currentColor" stroke="none"/>',
  starFill: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" fill="currentColor"/>',
};

// emoji → [ikonka, rang?]. Rang ko'rsatilmasa — matn rangi (currentColor).
const E = {
  '🎯': 'target', '🖨': 'printer', '📊': 'chart', '✏': 'pencil', '✎': 'pencil', '📋': 'clipboard', '⚠': 'alert', '🗑': 'trash', '🔍': 'search', '🔎': 'search', '🔭': 'search',
  '📈': 'trendUp', '📉': 'trendDown', '📣': 'megaphone', '📢': 'megaphone', '🧭': 'compass', '⚙': 'gear', '💰': 'coins', '💵': 'banknote', '🧾': 'receipt',
  '👥': 'users', '🧑‍🤝‍🧑': 'users', '👤': 'user', '🔄': 'refresh', '🔁': 'refresh', '🎓': 'gradcap', '🗓': 'calendar', '📅': 'calendar', '💡': 'bulb', '↗': 'arrowUpRight',
  '⭐': ['star', '#D97706'], '★': ['starFill', '#D97706'], '🤝': 'fileCheck', '🤖': 'bot', '🏢': 'building', '🏗': 'building', '🚀': 'rocket', '✅': ['checkCircle', '#15B67A'],
  '💬': 'message', '🗣': 'message', '🏆': ['trophy', '#D97706'], '🧩': 'grid', '🚧': 'cone', '🎬': 'video', '🔗': 'link', '🔑': 'key', '🔒': 'lock',
  '🔴': ['dot', '#EF4444'], '🟡': ['dot', '#EAB308'], '🟢': ['dot', '#22C55E'], '🟠': ['dot', '#F97316'],
  '💼': 'briefcase', '🛡': 'shield', '🍽': 'utensils', '🛒': 'cart', '🏭': 'factory', '🛠': 'wrench', '💻': 'laptop', '🏥': 'medical', '🩺': 'medical', '🏠': 'house', '🚚': 'truck',
  '🧲': 'magnet', '📁': 'folder', '🗂': 'folder', '🗃': 'folder', '👑': 'crown', '📄': 'file', '📝': 'file', '📑': 'file', '📜': 'file', '📞': 'phone', '📇': 'contact',
  '👁': 'eye', '🧪': 'flask', '☰': 'menu', '📐': 'triangle', '🧮': 'calculator', '↩': 'logout', '👋': 'logout', '↔': 'swap', '📸': 'camera', '🌐': 'globe', '▶': 'play', '✈': 'send',
  '📍': 'pin', '📰': 'news', '📥': 'inbox', '⏰': 'clock', '🎁': 'gift', '🗺': 'map', '🖱': 'mouse', '🎧': 'headphones', '🔻': 'funnel', '🎛': 'sliders', '🏦': 'landmark', '🏛': 'landmark',
  '🎉': 'sparkles', '📨': 'mail', '📦': 'box', '🥇': ['medal', '#D4A017'], '🥈': ['medal', '#9CA3AF'], '🥉': ['medal', '#B4691F'], '⤵': 'arrowDown', '💎': 'gem',
};

// Bitta emoji (variatsiya belgisi va birikmalari bilan). Jadvalda bo'lmagan belgi o'z holicha qoladi.
export const EMOJI_RE = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*/gu;
const norm = s => s.replace(/️/g, '');
export const iconOf = emoji => { const v = E[norm(emoji)]; return v ? (Array.isArray(v) ? { name: v[0], color: v[1] } : { name: v }) : null; };
export const hasIcon = text => { EMOJI_RE.lastIndex = 0; let m; while ((m = EMOJI_RE.exec(text))) if (E[norm(m[0])]) return true; return false; };

export function svgOf(name, color) {
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${color ? ` style="color:${color}"` : ''}>${ICONS[name]}</svg>`;
}

// Matnni bo'laklarga ajratadi: ['matn', {name, color}, 'matn', ...]
export function splitIcons(text) {
  const out = []; let last = 0, m;
  EMOJI_RE.lastIndex = 0;
  while ((m = EMOJI_RE.exec(text))) {
    const ic = iconOf(m[0]);
    if (!ic) continue;
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(ic); last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// Matndan emojilarni olib tashlaydi (<option> ichida SVG chizib bo'lmaydi)
export const stripIcons = text => text.replace(EMOJI_RE, m => (E[norm(m)] ? '' : m)).replace(/^\s+/, '');

// HTML satr: faqat teglar orasidagi matnda (atributlarga tegmaydi) emoji → SVG; <option> ichida — olib tashlanadi
export function replaceHtml(html) {
  if (!html || !hasIcon(html)) return html;
  let inOption = false;
  return html.split(/(<[^>]+>)/).map(part => {
    if (part.startsWith('<')) { if (/^<option\b/i.test(part)) inOption = true; else if (/^<\/(option|select)/i.test(part)) inOption = false; return part; }
    if (inOption) return stripIcons(part);
    return part.replace(EMOJI_RE, m => { const ic = iconOf(m); return ic ? svgOf(ic.name, ic.color) : m; });
  }).join('');
}

/* React boshqarmaydigan DOM (eski audit mexanizmi innerHTML bilan chizadi): emoji matn tugunlarini ikonkaga almashtiradi.
   Qaytgan funksiya kuzatishni to'xtatadi. */
export function watchIcons(...roots) {
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'svg']);
  const fix = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = w.nextNode())) if (hasIcon(n.nodeValue) && !SKIP.has(n.parentNode.nodeName)) nodes.push(n);
    nodes.forEach(node => {
      if (node.parentNode.nodeName === 'OPTION') { node.nodeValue = stripIcons(node.nodeValue); return; }
      const span = document.createElement('span');
      span.innerHTML = replaceHtml(node.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
      node.replaceWith(...span.childNodes);
    });
  };
  const els = roots.filter(Boolean);
  els.forEach(fix);
  const mo = new MutationObserver(list => { mo.disconnect(); list.forEach(m => m.target.isConnected && fix(m.target)); els.forEach(el => mo.observe(el, { childList: true, subtree: true })); });
  els.forEach(el => mo.observe(el, { childList: true, subtree: true }));
  return () => mo.disconnect();
}
