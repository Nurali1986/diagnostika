// Umumiy (CJM + EJM) hisobotlar: Muammolar, 30/60/90 reja va Tijorat taklifi.
// Har bir diagnostika uchun eski audit mexanizmi «ko'rinmas» (headless) rejimda ishga tushiriladi,
// natijalari birlashtiriladi. HTML legacy.css sinflaridan foydalanadi.
import { createEngine } from '../engine/legacyEngine.js';
import { DATA } from './model.js';
import { sharedProfile, sharedInd, indFor } from './setup.js';
import { replaceHtml } from './icons.js';

export const KINDS = ['cjm', 'ejm'];
export const KIND_NAME = { cjm: 'CJM · mijoz yo‘li', ejm: 'EJM · xodim yo‘li' };
const SHORT = { cjm: 'CJM', ejm: 'EJM' };
export const chip = k => `<span class="kchip ${k}">${SHORT[k]}</span>`;

export function makeEngines(diag) {
  const profile = sharedProfile(diag), ind = sharedInd(diag);
  const out = {};
  KINDS.forEach(kind => {
    const st = diag[kind] || {};
    const initial = { ans: st.ans || {}, services: { ...(st.services || {}) }, discount: st.discount || 0, profile, ind: indFor(kind, ind) };
    const eng = createEngine({ data: DATA[kind], kind, initial, headless: true });
    out[kind] = { ...eng.api, S: eng.S };
  });
  return out;
}

export const answered = E => KINDS.reduce((a, k) => a + E[k].overall().answered, 0);

// Sistemaviy muammolar (ildiz sabab bo'yicha guruhlar) — ikkala diagnostikadan, og'irlik bo'yicha
export function combinedGroups(E) {
  return KINDS.flatMap(k => E[k].rootGroups().map(g => ({ ...g, kind: k }))).sort((a, b) => b.max - a.max);
}

export function combinedStages(E) {
  const st = KINDS.map(k => E[k].stageGroups().map(arr => arr.map(g => ({ ...g, kind: k }))));
  return [0, 1, 2].map(i => [...st[0][i], ...st[1][i]].sort((a, b) => b.max - a.max));
}

export const STAGE_META = [
  { t: '0–30 kun · Nazoratni tiklash', sub: 'Kritik muammolar va quick wins', c: '#F0384B', from: 0, to: 30 },
  { t: '31–60 kun · Tizimlarni qurish', sub: 'SOP, CRM, KPI, dashboard', c: '#B87608', from: 30, to: 60 },
  { t: '61–90 kun · Avtomatlashtirish va optimallashtirish', sub: 'Avtomatika, AI, trening, nazorat', c: '#15B67A', from: 60, to: 90 },
];

export function stageTable(E, arr, from, to) {
  if (!arr.length) return '<p style="color:var(--muted)">Bu bosqichga vazifa tushmadi.</p>';
  const A = E.cjm;
  return `<table><tr><th style="width:30px">№</th><th>Bajarilishi kerak bo‘lgan vazifa</th><th style="width:52px">Yo‘l</th><th style="width:62px">Prioritet</th><th style="width:96px">Mas’ul</th><th style="width:86px">Deadline</th><th style="width:140px">Nazorat KPI</th></tr>
  ${arr.map((x, i) => `<tr><td>${i + 1}</td>
    <td><b>${A.taskText(x.sub)}</b><div style="color:var(--muted);font-size:12px">Sabab: ${x.sub.rc}. Natija: ${x.sub.dl}</div></td>
    <td>${chip(x.kind)}</td><td><span class="pill ${x.pr}">${x.pr}</span></td><td>${x.sub.ow}</td>
    <td>${A.dtFrom(Math.min(to, from + x.sub.dy))}</td><td style="font-size:12.5px">${x.sub.kpi}</td></tr>`).join('')}</table>`;
}

export function roadmapHtml(E) {
  const st = combinedStages(E);
  return STAGE_META.map((m, i) => `<div style="margin:16px 0">
    <h3 style="color:${m.c}">${m.t} <span style="color:var(--muted);font-weight:600;font-size:13px">· ${m.sub} · ${E.cjm.dtFrom(m.from)} — ${E.cjm.dtFrom(m.to)} · ${st[i].length} vazifa</span></h3>
    ${stageTable(E, st[i], m.from, m.to)}</div>`).join('');
}

export function problemCardHtml(E, g) {
  const srv = DATA[g.kind].SERVICES[g.sub.srv];
  return `<div class="pcard">
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
      <span class="pill ${g.pr}">${g.pr}</span>${chip(g.kind)}
      <b style="font-size:16px">${g.sub.s}</b>
      <span style="color:var(--muted);font-size:13px">${g.block.em} ${g.block.name}</span>
      <span style="margin-left:auto;color:var(--muted);font-size:12.5px">${g.items.length} ta mezon bajarilmagan</span>
    </div>
    <div class="pchain">
      <div class="pstep"><div class="lb">Belgi</div><p>${g.items.slice(0, 2).map(i => i.symptom).join('; ')}${g.items.length > 2 ? ` va yana ${g.items.length - 2} ta` : ''}</p></div>
      <div class="pstep"><div class="lb">Ildiz sabab</div><p>${g.sub.rc}</p></div>
      <div class="pstep"><div class="lb">Biznesga ta’siri</div><p>${g.sub.im}</p></div>
      <div class="pstep" style="background:var(--blue-l)"><div class="lb" style="color:var(--blue)">Bajarilishi kerak</div><p>${E.cjm.taskText(g.sub)}</p></div>
    </div>
    <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;font-size:13px">
      <div><b>Deliverable:</b> ${g.sub.dl}</div>
      <div><b>Maqsad KPI:</b> ${g.sub.kpi}</div>
      <div><b>Mas’ul:</b> ${g.sub.ow}</div>
      <div><b>Muddat:</b> ${g.sub.dy} kun</div>
      ${srv ? `<div><b>Tegishli xizmat:</b> ${srv.n}</div>` : ''}
    </div>
    <details style="margin-top:10px"><summary style="cursor:pointer;font-size:13px;color:var(--blue);font-weight:700">Bajarilmagan mezonlar ro‘yxati</summary>
      <table style="margin-top:8px"><tr><th>Mezon</th><th style="width:100px">Javob</th><th style="width:130px">Dalil</th></tr>
      ${g.items.map(i => `<tr><td>${i.symptom.split(': ').slice(1).join(': ')}</td><td>${i.v}</td><td>${i.ev}</td></tr>`).join('')}</table>
    </details>
  </div>`;
}

/* ---------- Tijorat taklifi: xizmatlar ---------- */
// Kalit: «cjm:SRV_SOP» — CJM va EJM xizmatlari nomi bir xil kalitda bo'lsa ham mazmuni farq qiladi
export const svcKey = (kind, k) => `${kind}:${k}`;
// prices: {«cjm:SRV_X»: narx} — rahbar shu biznes uchun qo'lda yozgan narxlar; std — standart narx
export function allServices(prices) {
  const P = prices || {};
  return KINDS.flatMap(kind => Object.entries(DATA[kind].SERVICES).map(([k, s]) => {
    const key = svcKey(kind, k), own = Number(P[key]);
    const custom = P[key] !== undefined && P[key] !== '' && Number.isFinite(own) && own >= 0;
    return { key, kind, k, ...s, std: s.p, p: custom ? own : s.p, custom };
  }));
}
export function recommendedKeys(E) {
  return KINDS.flatMap(kind => E[kind].recommended().map(r => ({ key: svcKey(kind, r.key), weight: r.weight })))
    .sort((a, b) => b.weight - a.weight);
}
export function chosenKeys(diag) {
  return KINDS.flatMap(kind => Object.entries((diag[kind] || {}).services || {}).filter(([, v]) => v).map(([k]) => svcKey(kind, k)));
}
export const hasSelection = diag => KINDS.some(kind => Object.keys((diag[kind] || {}).services || {}).length > 0);

// Xizmatlar tanlovi va chegirmani diagnostika holatiga yozish uchun patch
export function servicesPatch(diag, keys, discount) {
  const patch = {};
  KINDS.forEach(kind => {
    const services = {};
    Object.keys(DATA[kind].SERVICES).forEach(k => { services[k] = keys.includes(svcKey(kind, k)); });
    patch[kind] = { ...(diag[kind] || {}), services, discount };
  });
  return patch;
}

export const fmtSum = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' so‘m';

export function proposalHtml(E, diag, keys, discount) {
  const A = E.cjm, P0 = A.S.profile;
  const na = 'Ma’lumot taqdim etilmagan';
  const P = k => (P0[k] && String(P0[k]).trim() ? P0[k] : na);
  const SV = Object.fromEntries(allServices(diag.prices).map(s => [s.key, s]));
  const chosen = keys.filter(k => SV[k]);
  const sum = chosen.reduce((a, k) => a + SV[k].p, 0);
  const total = Math.round(sum * (1 - discount / 100));
  const g = combinedGroups(E);
  const ov = Object.fromEntries(KINDS.map(k => [k, E[k].overall()]));
  const indName = (DATA.cjm.INDUSTRIES.find(i => i.k === A.S.ind) || {}).n || 'Universal';
  const cnt = { HA: 0, QISMAN: 0, "YO'Q": 0, BILMAYMAN: 0, 'N/A': 0 };
  KINDS.forEach(k => E[k].allQ().forEach(q => { const a = E[k].S.ans[q.id]; if (a && a.v && cnt[a.v] != null) cnt[a.v]++; }));
  const done = KINDS.filter(k => ov[k].answered > 0);
  const avg = done.length ? Math.round(done.reduce((a, k) => a + ov[k].pct, 0) / done.length * 10) / 10 : 0;
  const totalQ = KINDS.reduce((a, k) => a + ov[k].total, 0), ansQ = KINDS.reduce((a, k) => a + ov[k].answered, 0);
  const allBlocks = KINDS.flatMap(k => E[k].blocks().map(b => ({ b, k, s: E[k].blockScore(b) })));

  const kindSection = k => ov[k].answered ? `<h3 style="margin:18px 0 8px">${chip(k)} ${KIND_NAME[k]} — ${ov[k].pct}%</h3>${E[k].dashKpis()}${E[k].dashCharts()}`
    : `<h3 style="margin:18px 0 8px">${chip(k)} ${KIND_NAME[k]}</h3><div class="note">Bu diagnostika hali o‘tkazilmagan.</div>`;

  return `<div class="doc-hd">
      <div style="display:flex;align-items:center;gap:12px">
        <svg viewBox="0 0 100 92" style="width:52px;height:52px"><path fill="#2F62EE" fill-rule="evenodd" d="M4,0 H96 A4,4 0 0 1 100,4 V72 A6,6 0 0 1 98,76 L88,87 A5,5 0 0 1 80,87 L72,78 A7,7 0 0 0 66,76 H34 A7,7 0 0 0 28,78 L20,87 A5,5 0 0 1 12,87 L2,76 A6,6 0 0 1 0,72 V4 A4,4 0 0 1 4,0 Z M14,14 H35 C41,14 43,29 50,29 C57,29 59,14 65,14 H86 V62 C78,62 72,64 68,68 L50,85 L32,68 C28,64 22,62 14,62 Z"/></svg>
        <div><div style="font-size:22px;font-weight:800;letter-spacing:-.03em;line-height:1.05">Tizim<br>Markaz</div></div>
      </div>
      <div style="text-align:right">
        <div style="font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:800">Tijorat taklifi</div>
        <div style="font-size:24px;font-weight:800;margin-top:4px">${P('name')}</div>
        <div style="color:var(--muted);font-size:13.5px">Diagnostika sanasi: ${P('date')} · O‘tkazuvchi: ${P('auditor')}</div>
      </div>
    </div>

    <h2>1. Diagnostika natijasi</h2>
    <p>${P('name')} kompaniyasida ${indName} yo‘nalishi bo‘yicha ikki tomonlama tizimli diagnostika o‘tkazildi: mijoz yo‘li (CJM) va xodim yo‘li (EJM).
    Tekshiruv ${allBlocks.length} ta boshqaruv bloki va ${totalQ} ta mezonni qamrab oldi (${ansQ} tasiga javob berilgan).
    Javoblar taqsimoti: bajarilgan — ${cnt.HA}, qisman — ${cnt.QISMAN}, bajarilmagan — ${cnt["YO'Q"]}, noma’lum — ${cnt.BILMAYMAN}, qo‘llanilmaydi — ${cnt['N/A']}.</p>
    <div class="kpis">
      <div class="kpi"><div class="lb">Umumiy tizim darajasi</div><div class="vl" style="color:${A.pcolor(avg)}">${avg}%</div><span class="lvl" style="background:${A.level(avg).bg};color:${A.level(avg).c}">${A.level(avg).n}</span></div>
      ${KINDS.map(k => `<div class="kpi"><div class="lb">${KIND_NAME[k]}</div><div class="vl" style="color:${A.pcolor(ov[k].pct)}">${ov[k].answered ? ov[k].pct + '%' : '—'}</div><div class="sb">${ov[k].answered} / ${ov[k].total} mezon</div></div>`).join('')}
      <div class="kpi"><div class="lb">Sistemaviy muammolar</div><div class="vl" style="color:var(--red)">${g.length}</div><div class="sb">P0: ${g.filter(x => x.pr === 'P0').length} · P1: ${g.filter(x => x.pr === 'P1').length}</div></div>
    </div>
    ${KINDS.map(kindSection).join('')}
    <p style="margin-top:14px"><b>Xulosa:</b> ${avg}% tizimlashuv darajasi. Eng zaif bloklar — ${allBlocks.filter(x => x.s.answered).sort((a, b) => a.s.pct - b.s.pct).slice(0, 3).map(x => `${x.b.name} (${SHORT[x.k]}, ${x.s.pct}%)`).join(', ') || '—'}.</p>
    ${ansQ < totalQ ? `<div class="note">Audit ${Math.round(ansQ / totalQ * 1000) / 10}% to‘ldirilgan. Qolgan ${totalQ - ansQ} ta mezon bo‘yicha ma’lumot taqdim etilmagan — natija yakuniy emas.</div>` : ''}

    <h2>2. Bloklar bo‘yicha natija</h2>
    <table><tr><th style="width:56px">Yo‘l</th><th>Blok</th><th style="width:110px">Javob berildi</th><th style="width:80px">Natija</th><th style="width:150px">Holat</th></tr>
    ${allBlocks.map(({ b, k, s }) => { const l = A.level(s.pct);
      return `<tr><td>${chip(k)}</td><td><b>${b.name}</b></td><td>${s.answered}/${s.total}</td>
      <td style="font-weight:800;color:${A.pcolor(s.pct)}">${s.pct}%</td>
      <td><span class="pill" style="background:${l.bg};color:${l.c}">${l.n}</span></td></tr>`; }).join('')}</table>

    <h2>3. Eng kritik muammolar va ularning biznesga ta’siri</h2>
    ${g.slice(0, 8).map((x, i) => `<div style="margin-bottom:16px">
      <h3>${i + 1}. ${x.sub.s} <span class="pill ${x.pr}">${x.pr}</span> ${chip(x.kind)}</h3>
      <p><b>Ildiz sabab:</b> ${x.sub.rc}</p>
      <p><b>Biznesga ta’siri:</b> ${x.sub.im}</p>
      <p><b>Dalil:</b> ${x.items.length} ta mezon bajarilmagan yoki qisman bajarilgan (${x.block.name}).</p>
    </div>`).join('') || '<p>Muammo aniqlanmadi.</p>'}

    <h2>4. Bajarilishi kerak bo‘lgan ishlar</h2>
    <p>Quyidagi ishlar diagnostika natijasidan kelib chiqib belgilandi. Har bir qator — bajarilishi shart bo‘lgan aniq vazifa.</p>
    <table><tr><th style="width:34px">№</th><th>Bajarilishi kerak bo‘lgan vazifa</th><th style="width:56px">Yo‘l</th><th style="width:70px">Prioritet</th><th style="width:120px">Mas’ul</th><th style="width:70px">Muddat</th></tr>
    ${g.slice(0, 14).map((x, i) => `<tr><td>${i + 1}</td>
      <td><b>${A.taskText(x.sub)}</b><div style="color:var(--muted);font-size:12.5px">Natija (deliverable): ${x.sub.dl}. Nazorat KPI: ${x.sub.kpi}.</div></td>
      <td>${chip(x.kind)}</td><td><span class="pill ${x.pr}">${x.pr}</span></td><td>${x.sub.ow}</td><td>${x.sub.dy} kun</td></tr>`).join('')}</table>

    <h2>5. 30 / 60 / 90 kunlik bajarish jadvali</h2>
    ${roadmapHtml(E)}

    <h2>6. Amalga oshirish bosqichlari</h2>
    <div class="stage"><div class="no">1</div><div><h3>Yasab berish</h3>
      <p>Diagnostikada aniqlangan bo‘shliqlar bo‘yicha kerakli tizimlar, hujjatlar va reglamentlar ishlab chiqiladi.</p></div></div>
    <div class="stage"><div class="no">2</div><div><h3>Joriy qilish va o‘rgatish</h3>
      <p>Tizimlar amaliyotga tatbiq etiladi, xodimlar ulardan foydalanishga o‘rgatiladi, mas’ullar va muddatlar biriktiriladi.</p></div></div>
    <div class="stage"><div class="no">3</div><div><h3>Kuzatish va optimallashtirish</h3>
      <p>KPI orqali tizimning real ishlashi kuzatiladi, chetlanishlar tuzatiladi va jarayonlar optimallashtiriladi.</p></div></div>

    <h2>7. Umumiy muddat</h2>
    <p>Ishlar 30 / 60 / 90 kunlik bosqichlarga taqsimlanadi: 0–30 kun — kritik muammolar va tez natija beruvchi ishlar; 31–60 kun — asosiy tizimlarni qurish; 61–90 kun — avtomatlashtirish, trening va nazorat.</p>

    <h2>8. Xizmatlar va narxlar</h2>
    ${chosen.length ? chosen.map(k => { const s = SV[k];
      return `<div class="svc-row"><span style="color:var(--blue);font-weight:800">✓</span>
      <span><b>${s.n}</b> ${chip(s.kind)}<small>${s.d}</small></span><span class="pr">${fmtSum(s.p)}</span></div>`; }).join('') : '<p>Xizmat tanlanmagan.</p>'}
    ${chosen.length ? `<div class="total"><div>
      <div style="font-size:13px;color:var(--muted);font-weight:700">JAMI${discount ? ` (chegirma ${discount}% hisobga olingan, asl summa ${fmtSum(sum)})` : ''}</div>
      <div style="font-size:12.5px;color:var(--muted)">${chosen.length} ta xizmat</div></div>
      <div class="t">${fmtSum(total)}</div></div>` : ''}
    <p style="font-size:12.5px;color:var(--muted);margin-top:10px">Narxlar 2026-yil avgust holatiga ko‘rsatilgan.${chosen.some(k => SV[k].src === 2 && !SV[k].custom) ? ' Ayrim xizmatlar narxi Toshkent bozoridagi taxminiy qiymat asosida hisoblangan va yakuniy kelishuvda aniqlashtiriladi.' : ''}</p>

    <h2>9. Kutiladigan natija</h2>
    <p>Quyida joriy holat va maqsadli ko‘rsatkichlar keltirilgan. Natijalar kafolat sifatida emas, o‘lchanadigan maqsad sifatida belgilanadi.</p>
    <table><tr><th style="width:56px">Yo‘l</th><th>Yo‘nalish</th><th style="width:110px">Joriy holat</th><th style="width:120px">Maqsad</th><th>O‘lchash usuli</th></tr>
    ${allBlocks.filter(x => x.s.answered && x.s.pct < 80).sort((a, b) => a.s.pct - b.s.pct).slice(0, 8).map(x => {
      const t = Math.min(85, Math.max(x.s.pct + 20, 60));
      return `<tr><td>${chip(x.k)}</td><td><b>${x.b.name}</b></td><td>${x.s.pct}%</td><td>${t}%</td><td style="font-size:12.5px">Shu metodika bo‘yicha takroriy diagnostika (90 kundan keyin)</td></tr>`; }).join('')}
    </table>
    <p style="font-size:12.5px;color:var(--muted);margin-top:10px">Diagnostika natijasi tizim bo‘shliqlarini ko‘rsatadi. Tizim darajasi va tushum o‘sishi o‘rtasidagi bevosita sababiy bog‘liqlik isbotlanmagani sababli daromad o‘sishi bo‘yicha aniq raqamli va’dalar berilmaydi.</p>

    <h2>10. Kelishuv</h2>
    <div style="display:flex;justify-content:space-between;gap:30px;margin-top:26px;flex-wrap:wrap">
      <div style="flex:1;min-width:200px"><div style="border-bottom:1px solid var(--ink);height:44px"></div>
        <div style="font-size:13px;color:var(--muted);margin-top:6px">Tizim Markaz vakili</div></div>
      <div style="flex:1;min-width:200px"><div style="border-bottom:1px solid var(--ink);height:44px"></div>
        <div style="font-size:13px;color:var(--muted);margin-top:6px">${P('name')} vakili</div></div>
    </div>`;
}

/* ---------- Chop etish ---------- */
export function printHtml(html) {
  const area = document.getElementById('printarea');
  if (!area) return;
  area.innerHTML = replaceHtml(`<div class="doc" style="border:0;box-shadow:none;padding:0">${html}</div>`);
  setTimeout(() => { window.print(); setTimeout(() => { area.innerHTML = ''; }, 600); }, 60);
}
