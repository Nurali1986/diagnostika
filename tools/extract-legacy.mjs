// Eski Diagnostika_CJM.html / Diagnostika_EJM.html fayllaridan savollar bazasi,
// audit mantiqi va CSS ni frontend/src ichiga ajratib oladi.
// Ishga tushirish:  node tools/extract-legacy.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'frontend', 'src');
const read = f => fs.readFileSync(path.join(root, f), 'utf8').split(/\r?\n/);
const write = (f, s) => {
  const p = path.join(out, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s);
  console.log('yozildi:', f, (s.length / 1024).toFixed(1) + ' KB');
};
const idx = (lines, pred, from = 0) => {
  for (let i = from; i < lines.length; i++) if (pred(lines[i])) return i;
  throw new Error('qator topilmadi');
};
const replaceOnce = (s, a, b) => {
  if (!s.includes(a)) throw new Error('patch topilmadi: ' + a);
  return s.replace(a, b);
};

const cjm = read('Diagnostika_CJM.html');
const ejm = read('Diagnostika_EJM.html');

/* ---------- Ma'lumotlar ---------- */
function dataSection(lines) {
  const a = idx(lines, l => l.startsWith('const SERVICES'));
  const b = idx(lines, l => l.startsWith('const S={'));
  // "const S={" dan oldingi izoh blokini kesib tashlaymiz
  let end = b;
  while (!lines[end - 1].startsWith('};') && !lines[end - 1].startsWith('];')) end--;
  return lines.slice(a, end).join('\n');
}
const exp = s => s.replace(/^const (SERVICES|CORE_BY_IND|INDUSTRIES|MODULES)\b/gm, 'export const $1');
const head = '/* AUTO-GENERATED: tools/extract-legacy.mjs — qo‘lda tahrirlamang */\n/* eslint-disable */\n';

write('data/cjm.js', head + exp(dataSection(cjm)) + '\nexport const CORE_BY_IND={universal:CORE};\n');
write('data/ejm.js', head + exp(dataSection(ejm)) + '\n');

/* ---------- Audit mantiqi (CJM va EJM uchun umumiy) ---------- */
{
  const a = idx(ejm, l => l.startsWith('const S={'));
  let b = ejm.length - 1;
  while (ejm[b].trim() !== 'render();') b--;
  let code = ejm.slice(a, b).join('\n');
  code = replaceOnce(code, 'function render(){', 'function render(){__notify();');
  code = replaceOnce(code, 'screen:"intro"', 'screen:"profile"');
  code = replaceOnce(code, 'function go(k){', 'function go(k){if(embedded&&__EXT.includes(k)){onExternal&&onExternal(k);return;}');
  code = replaceOnce(code, 'Tizim Markaz — EJM diagnostika tizimi',
    'Tizim Markaz — ${kind==="ejm"?"EJM":"biznes"} diagnostika tizimi');
  const fns = [...code.matchAll(/^function\s+([A-Za-z_]\w*)/gm)].map(m => m[1]);

  write('engine/legacyEngine.js', `${head}
// Eski bir faylli diagnostika instrumentining audit/hisobot mantiqi.
// DOMda #nav, #main va #printarea elementlari bo'lishi shart.
// embedded=true — platforma rejimi: «Kompaniya profili», «Yo‘nalish», «Muammolar», «30/60/90» va «Tijorat taklifi»
// CJM+EJM uchun umumiy sahifalarda, shuning uchun ular CJM/EJM ichida ko'rsatilmaydi (go() → onExternal).
// headless=true — DOMga tegmaydi, faqat hisob-kitob funksiyalarini qaytaradi (umumiy hisobotlar uchun).
export function createEngine({data,kind,initial,onChange,embedded,headless,onExternal}){
const __SETUP=["intro","profile","industry"], __EXT=["problems","roadmap","proposal"];
const {SERVICES,CORE_BY_IND,INDUSTRIES,MODULES}=data;
const __notify=()=>{try{onChange&&onChange(S);}catch(e){console.error(e);}};
${code}
if(initial){
  Object.assign(S.profile,initial.profile||{});
  if(initial.ind&&INDUSTRIES.some(i=>i.k===initial.ind))S.ind=initial.ind;
  S.ans=initial.ans||{};S.services=initial.services||{};S.discount=initial.discount||0;
  if(initial.screen&&initial.screen!=="intro")S.screen=initial.screen;
  if(initial.curBlock)S.curBlock=initial.curBlock;
}
if(embedded){
  for(let i=SCREENS.length-1;i>=0;i--)if(__SETUP.includes(SCREENS[i].k)||__EXT.includes(SCREENS[i].k))SCREENS.splice(i,1);
  if(__SETUP.includes(S.screen))S.screen="audit";
  if(__EXT.includes(S.screen))S.screen="dash";
}else if(!(S.profile.name||"").trim())S.screen="profile";
const __api={${fns.join(',')}};
if(headless)return {S,api:__api,destroy(){}};
Object.assign(window,__api,{S});
const __main=document.getElementById('main');
__main.addEventListener('input',__notify);
__main.addEventListener('change',__notify);
render();
return {
  S,
  destroy(){
    __main.removeEventListener('input',__notify);
    __main.removeEventListener('change',__notify);
    Object.keys(__api).forEach(k=>{try{delete window[k];}catch(e){}});
    try{delete window.S;}catch(e){}
    __main.innerHTML="";
    const n=document.getElementById('nav'); if(n)n.innerHTML="";
  }
};
}
`);
}

/* ---------- CSS ---------- */
{
  const a = idx(ejm, l => l.trim() === '<style>');
  const b = idx(ejm, l => l.trim() === '</style>');
  write('styles/legacy.css', '/* AUTO-GENERATED: tools/extract-legacy.mjs */\n' + ejm.slice(a + 1, b).join('\n') + '\n');
}
