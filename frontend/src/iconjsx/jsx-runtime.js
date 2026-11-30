// Maxsus JSX runtime: barcha JSX shu orqali o'tadi (vite.config.js → jsxImportSource).
// HTML elementlarining matnidagi emojilar SVG ikonkaga almashtiriladi — kodda va ma'lumotlarda emoji qolaveradi.
import * as R from 'react/jsx-runtime';
import { hasIcon, splitIcons, stripIcons, svgOf, replaceHtml } from '../lib/icons.js';

export const Fragment = R.Fragment;
const NO_SVG = new Set(['option', 'textarea', 'title', 'style', 'script', 'select', 'input', 'datalist']);
const STRIP = new Set(['option']);

const iconEl = (ic, key) => R.jsx('span', { className: 'ic-w', dangerouslySetInnerHTML: { __html: svgOf(ic.name, ic.color) } }, key);
const expand = (text, keyBase) => splitIcons(text).map((part, i) => (typeof part === 'string' ? part : iconEl(part, `${keyBase}-${i}`)));

// {props, multi}: multi — children massivga aylandi (statik massiv sifatida uzatiladi, kalit ogohlantirishi bo'lmaydi)
export function fixProps(type, props) {
  if (!props) return { props, multi: false };
  // Komponentlar (masalan, Link) va Fragment: matnli children ham almashtiriladi — ular matnni o'zgarishsiz ichkariga uzatadi
  const host = typeof type === 'string';
  const html = host && props.dangerouslySetInnerHTML;
  if (html && typeof html.__html === 'string' && hasIcon(html.__html)) return { props: { ...props, dangerouslySetInnerHTML: { __html: replaceHtml(html.__html) } }, multi: false };
  const ch = props.children;
  if (host && STRIP.has(type)) {
    if (typeof ch === 'string' && hasIcon(ch)) return { props: { ...props, children: stripIcons(ch) }, multi: false };
    if (Array.isArray(ch) && ch.some(x => typeof x === 'string' && hasIcon(x))) return { props: { ...props, children: ch.map(x => (typeof x === 'string' ? stripIcons(x) : x)) }, multi: true };
    return { props, multi: false };
  }
  if (host && NO_SVG.has(type)) return { props, multi: false };
  if (typeof ch === 'string') return hasIcon(ch) ? { props: { ...props, children: expand(ch, 'i') }, multi: true } : { props, multi: false };
  if (Array.isArray(ch) && ch.some(x => typeof x === 'string' && hasIcon(x))) {
    return { props: { ...props, children: ch.flatMap((x, i) => (typeof x === 'string' && hasIcon(x) ? expand(x, 'i' + i) : [x])) }, multi: true };
  }
  return { props, multi: false };
}

export function jsx(type, props, key) {
  const f = fixProps(type, props);
  return f.multi ? R.jsxs(type, f.props, key) : R.jsx(type, f.props, key);
}
export function jsxs(type, props, key) {
  return R.jsxs(type, fixProps(type, props).props, key);
}
