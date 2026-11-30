/* AUTO-GENERATED: tools/extract-legacy.mjs — qo‘lda tahrirlamang */
/* eslint-disable */

// Eski bir faylli diagnostika instrumentining audit/hisobot mantiqi.
// DOMda #nav, #main va #printarea elementlari bo'lishi shart.
// embedded=true — platforma rejimi: «Kompaniya profili», «Yo‘nalish», «Muammolar», «30/60/90» va «Tijorat taklifi»
// CJM+EJM uchun umumiy sahifalarda, shuning uchun ular CJM/EJM ichida ko'rsatilmaydi (go() → onExternal).
// headless=true — DOMga tegmaydi, faqat hisob-kitob funksiyalarini qaytaradi (umumiy hisobotlar uchun).
export function createEngine({data,kind,initial,onChange,embedded,headless,onExternal}){
const __SETUP=["intro","profile","industry"], __EXT=["problems","roadmap","proposal"];
const {SERVICES,CORE_BY_IND,INDUSTRIES,MODULES}=data;
const __notify=()=>{try{onChange&&onChange(S);}catch(e){console.error(e);}};
const S={
  profile:{name:"",industry:"",model:"B2C",products:"",years:"",staff:"",branches:"",region:"",clients:"",revenue:"",check:"",channels:"",crm:"Yo‘q",erp:"Yo‘q",pains:"",goal:"",date:new Date().toISOString().slice(0,10),auditor:"Tizim Markaz"},
  ind:"universal",
  ans:{},
  services:{},
  discount:0,
  screen:"profile",
  curBlock:"B01",
  pfilter:"all"
};

/* Faol bloklar ro'yxati (core + industry module) */
function blocks(){
  const CORE = CORE_BY_IND[S.ind] || CORE_BY_IND.universal;
  const b=CORE.map(x=>x);
  const m=MODULES[S.ind];
  if(m) b.push({id:"IND",name:m.name,em:m.em,c:"#00A9B5",subs:m.subs,ind:true});
  return b;
}
function qid(bi,si,qi){return bi+"-"+si+"-"+qi;}
function allQ(){
  const out=[];
  blocks().forEach(b=>b.subs.forEach((sb,si)=>sb.q.forEach((q,qi)=>{
    out.push({id:qid(b.id,si,qi),block:b,sub:sb,text:q[0],w:q[1],why:q[2]||""});
  })));
  return out;
}

/* ============================================================
   5. HISOBLASH
   ============================================================ */
const VAL={"HA":1,"QISMAN":0.5,"YO'Q":0,"BILMAYMAN":0,"N/A":null};
function scoreOf(list){
  let num=0,den=0,answered=0,na=0;
  list.forEach(q=>{
    const a=S.ans[q.id];
    if(!a||!a.v){return;}
    answered++;
    if(a.v==="N/A"){na++;return;}
    num+=VAL[a.v]*q.w; den+=q.w;
  });
  return {pct:den?Math.round(num/den*1000)/10:0,answered,na,total:list.length,den};
}
function blockScore(b){
  const list=allQ().filter(q=>q.block.id===b.id);
  return scoreOf(list);
}
function overall(){return scoreOf(allQ());}
function level(p){
  if(p<=20)return{n:"KRITIK",c:"var(--red)",bg:"var(--red-l)"};
  if(p<=40)return{n:"ZAIF",c:"#C2410C",bg:"var(--amber-l)"};
  if(p<=60)return{n:"RIVOJLANMOQDA",c:"#B87608",bg:"var(--amber-l)"};
  if(p<=80)return{n:"BOSHQARILADI",c:"var(--blue)",bg:"var(--blue-l)"};
  return{n:"TIZIMLASHTIRILGAN",c:"var(--green)",bg:"var(--green-l)"};
}
function pcolor(p){return p<=40?"var(--red)":p<=60?"var(--amber)":p<=80?"var(--blue)":"var(--green)";}

/* Muammolar */
function problems(){
  const out=[];
  allQ().forEach(q=>{
    const a=S.ans[q.id];
    if(!a||!a.v)return;
    if(a.v==="HA"||a.v==="N/A")return;
    const sb=q.sub;
    const urg = a.v==="YO'Q"?(q.w>=5?5:q.w>=4?4:3):(q.w>=5?4:3);
    const risk = q.w;
    const impact = sb.ip;
    const effort = sb.ef;
    const score = Math.round((impact*2 + urg*1.5 + risk*1.5) / (effort*0.6) *10)/10;
    let pr = score>=17?"P0":score>=13?"P1":score>=9.5?"P2":"P3";
    if(a.v==="BILMAYMAN") pr = pr==="P0"?"P1":pr;
    out.push({
      id:q.id, block:q.block, sub:sb, w:q.w, v:a.v, note:a.note||"", ev:a.ev||"Dalil yo‘q",
      symptom:(a.v==="YO'Q"?"Mezon bajarilmayapti: ":a.v==="QISMAN"?"Mezon qisman bajarilmoqda: ":"Rahbariyat holatni bilmaydi: ")+q.text.replace(/\?$/,""),
      problem:q.text.replace(/\?$/,"").replace(/mavjudmi$/,"mavjud emas").replace(/bormi$/,"yo‘q"),
      root:sb.rc,impact:sb.im,solution:sb.so,dl:sb.dl,kpi:sb.kpi,ow:sb.ow,dy:sb.dy,
      srv:sb.srv,ip:impact,ur:urg,rk:risk,ef:effort,score,pr
    });
  });
  return out.sort((a,b)=>b.score-a.score);
}
function quickWins(){return problems().filter(p=>p.ip>=4&&p.ef<=2).slice(0,12);}

/* Muammolarni yechim bo'yicha guruhlash (sistemaviy muammo) */
function rootGroups(){
  const map={};
  problems().forEach(p=>{
    const k=p.block.id+"|"+p.sub.s;
    if(!map[k])map[k]={block:p.block,sub:p.sub,items:[],max:0,pr:"P3"};
    map[k].items.push(p);
    if(p.score>map[k].max){map[k].max=p.score;map[k].pr=p.pr;}
  });
  return Object.values(map).sort((a,b)=>b.max-a.max);
}

/* Tavsiya etilgan xizmatlar */
function recommended(){
  const need={};
  rootGroups().forEach(g=>{
    const s=g.sub.srv; if(!s)return;
    if(!need[s])need[s]={key:s,groups:[],weight:0};
    need[s].groups.push(g);
    need[s].weight+=g.max;
  });
  return Object.values(need).sort((a,b)=>b.weight-a.weight);
}
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,".")+" so‘m";}

/* ============================================================
   6. NAVIGATSIYA
   ============================================================ */
const SCREENS=[
 {k:"intro",n:"Bosh sahifa"},
 {k:"profile",n:"Kompaniya profili"},
 {k:"industry",n:"Yo‘nalish"},
 {k:"audit",n:"Audit"},
 {k:"dash",n:"Dashboard"},
 {k:"problems",n:"Muammolar"},
 {k:"roadmap",n:"30/60/90"},
 {k:"proposal",n:"Tijorat taklifi"}
];
function go(k){if(embedded&&__EXT.includes(k)){onExternal&&onExternal(k);return;}S.screen=k;render();window.scrollTo({top:0,behavior:'instant'});}
function renderNav(){
  const started = S.profile.name.trim().length>0;
  document.getElementById('nav').innerHTML = SCREENS.filter(s=>s.k!=="intro").map(s=>{
    const dis = !started && s.k!=="profile";
    return `<button class="${S.screen===s.k?'on':''}" ${dis?'disabled':''} onclick="go('${s.k}')">${s.n}</button>`;
  }).join("");
}

/* ============================================================
   7. EKRANLAR
   ============================================================ */
function render(){__notify();
  renderNav();
  const m=document.getElementById('main');
  m.innerHTML = ({intro:vIntro,profile:vProfile,industry:vIndustry,audit:vAudit,dash:vDash,problems:vProblems,roadmap:vRoadmap,proposal:vProposal})[S.screen]();
  if(S.screen==="dash") drawRadar();
}

/* ---- Intro ---- */
function vIntro(){
  return `<section class="screen"><div class="wrap">
  <div class="hero">
    <span class="eyebrow">Tizim Markaz · EJM diagnostika</span>
    <h1>Xodim yo‘lida (Employee Journey) nima noto‘g‘ri ishlayotganini 1 kunda aniqlang</h1>
    <p>Bu tizim vakansiyadan tortib xodim ishdan ketguncha — butun HR jarayonini 8 ta boshqaruv bloki va yuzlab mezon bo‘yicha tekshiradi, muammoning ildiz sababini topadi, ustuvorlikka ajratadi va tayyor tijorat taklifiga aylantiradi.</p>
    <button class="btn" onclick="go('profile')">Diagnostikani boshlash →</button>
  </div>
  <div class="feats">
    <div class="feat"><div class="ic" style="background:var(--blue-l);color:var(--blue)">📋</div><h4>${allQCount()} ta mezon</h4><p>8 ta umumiy HR blok va tanlangan yo‘nalish bo‘yicha chuqur audit moduli.</p></div>
    <div class="feat"><div class="ic" style="background:var(--green-l);color:var(--green)">📊</div><h4>Avtomatik dashboard</h4><p>Umumiy tizim darajasi, bloklar bo‘yicha natija, heatmap va risk indikatorlari.</p></div>
    <div class="feat"><div class="ic" style="background:var(--red-l);color:var(--red)">🔍</div><h4>Ildiz sabab tahlili</h4><p>Belgi → muammo → ildiz sabab → biznesga ta’sir → yechim → KPI zanjiri.</p></div>
    <div class="feat"><div class="ic" style="background:var(--violet-l);color:var(--violet)">🧾</div><h4>Tayyor tijorat taklifi</h4><p>Diagnostika natijasidan xizmatlar va narxlar bilan taklif shakllanadi.</p></div>
  </div>
  <div class="card pad" style="margin-top:22px">
    <h3 style="margin-bottom:10px">Qanday ishlaydi</h3>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">
      ${["Kompaniya ma’lumotlarini kiriting","Yo‘nalishni tanlang","Blokma-blok javob bering","Dashboardni ko‘ring","Muammo va yechimlarni oling","Tijorat taklifini chop eting"].map((t,i)=>
      `<div class="pstep"><div class="lb">${i+1}-qadam</div><p>${t}</p></div>`).join("")}
    </div>
  </div>
  </div></section>`;
}
function allQCount(){let n=0;(CORE_BY_IND[S.ind]||CORE_BY_IND.universal).forEach(b=>b.subs.forEach(s=>n+=s.q.length));return n;}

/* ---- Profil ---- */
function F(lbl,key,ph,type){
  return `<div class="fld"><label>${lbl}</label><input type="${type||'text'}" value="${(S.profile[key]||'').replace(/"/g,'&quot;')}" placeholder="${ph||''}" oninput="S.profile.${key}=this.value;${key==='name'?'renderNav();':''}"></div>`;
}
function vProfile(){
  return `<section class="screen"><div class="wrap">
  <h1 style="font-size:28px;margin-bottom:6px">Kompaniya profili</h1>
  <p style="color:var(--muted);margin-bottom:20px">Diagnostikadan oldin kompaniya haqida boshlang‘ich ma’lumotlarni to‘ldiring. Ma’lumot bo‘lmasa maydonni bo‘sh qoldiring — hisobotda «Ma’lumot taqdim etilmagan» deb ko‘rsatiladi.</p>
  <div class="card pad">
    <div class="grid2">
      ${F("Kompaniya nomi *","name","Masalan: Alfa Group")}
      ${F("Faoliyat sohasi","industry","Masalan: chakana savdo")}
      <div class="fld"><label>Biznes modeli</label><select onchange="S.profile.model=this.value">
        ${["B2C","B2B","B2G","Aralash"].map(o=>`<option ${S.profile.model===o?'selected':''}>${o}</option>`).join("")}</select></div>
      ${F("Mahsulot yoki xizmatlari","products","Asosiy yo‘nalishlar")}
      ${F("Necha yildan beri ishlaydi","years","","number")}
      ${F("Xodimlar soni","staff","","number")}
      ${F("Filiallar soni","branches","","number")}
      ${F("Hudud","region","Masalan: Toshkent shahri")}
      ${F("Mijozlar soni (bazada)","clients","")}
      ${F("Oylik tushum diapazoni","revenue","Masalan: 300–500 mln so‘m")}
      ${F("O‘rtacha chek","check","Masalan: 1 200 000 so‘m")}
      ${F("Asosiy sotuv kanallari","channels","Instagram, tavsiya, Telegram...")}
      <div class="fld"><label>CRM mavjudmi</label><select onchange="S.profile.crm=this.value">${["Yo‘q","Bor","Qisman"].map(o=>`<option ${S.profile.crm===o?'selected':''}>${o}</option>`).join("")}</select></div>
      <div class="fld"><label>ERP mavjudmi</label><select onchange="S.profile.erp=this.value">${["Yo‘q","Bor","Qisman"].map(o=>`<option ${S.profile.erp===o?'selected':''}>${o}</option>`).join("")}</select></div>
      ${F("Diagnostika sanasi","date","","date")}
      ${F("Diagnostikani o‘tkazuvchi","auditor","")}
    </div>
    <div class="grid2" style="margin-top:16px">
      <div class="fld"><label>Rahbarning eng katta 3 ta og‘riqli nuqtasi</label><textarea placeholder="1. ...&#10;2. ...&#10;3. ..." oninput="S.profile.pains=this.value">${S.profile.pains}</textarea></div>
      <div class="fld"><label>Keyingi 12 oylik maqsad</label><textarea placeholder="Masalan: tushumni 2 barobar oshirish, 3 ta filial ochish" oninput="S.profile.goal=this.value">${S.profile.goal}</textarea></div>
    </div>
    <div style="margin-top:20px"><button class="btn" onclick="nextFromProfile()">Keyingi: yo‘nalishni tanlash →</button></div>
  </div>
  </div></section>`;
}
function nextFromProfile(){
  const n=(S.profile.name||"").trim();
  if(!n){alert("Kompaniya nomini kiriting.");return;}
  go('industry');
}

/* ---- Yo'nalish ---- */
function vIndustry(){
  const m=MODULES[S.ind];
  const extra=m?m.subs.reduce((a,s)=>a+s.q.length,0):0;
  return `<section class="screen"><div class="wrap">
  <h1 style="font-size:28px;margin-bottom:6px">Yo‘nalishni tanlang</h1>
  <p style="color:var(--muted);margin-bottom:20px">Universal bloklar barcha kompaniyalar uchun bir xil qoladi. Tanlangan sohaga qarab qo‘shimcha savollar moduli qo‘shiladi.</p>
  <div class="inds">
    ${INDUSTRIES.map(i=>`<div class="ind ${S.ind===i.k?'on':''}" onclick="S.ind='${i.k}';S.curBlock='B01';render()">
      <span class="em">${i.em}</span><b>${i.n}</b><small>${i.d}</small></div>`).join("")}
  </div>
  <div class="card pad" style="margin-top:20px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
    <div><b>Auditda ${allQ().length} ta mezon tekshiriladi</b>
    <div style="color:var(--muted);font-size:13.5px">${allQCount()} universal mezon${extra?` + ${extra} ta ${m.name.toLowerCase()} mezoni`:""}</div></div>
    <button class="btn" onclick="go('audit')">Auditni boshlash →</button>
  </div>
  </div></section>`;
}

/* ---- Audit ---- */
function vAudit(){
  const bl=blocks();
  const b=bl.find(x=>x.id===S.curBlock)||bl[0];
  const ov=overall();
  const side=`<aside class="side"><div class="card pad">
    <div style="font-size:12px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px">Umumiy progress</div>
    <div class="prog"><i style="width:${ov.total?ov.answered/ov.total*100:0}%"></i></div>
    <div style="font-size:13px;color:var(--muted);margin:7px 0 14px">${ov.answered} / ${ov.total} javob berilgan</div>
    ${bl.map((x,i)=>{const s=blockScore(x);
      return `<div class="blk-item ${x.id===S.curBlock?'on':''}" onclick="S.curBlock='${x.id}';render()">
        <span class="n">${x.ind?'★':String(i+1).padStart(2,'0')}</span>
        <span style="flex:1">${x.name}</span>
        <span class="pc">${s.answered}/${s.total}</span></div>`}).join("")}
  </div></aside>`;

  const bs=blockScore(b);
  const body=`<div>
    <div class="card pad" style="margin-bottom:18px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
      <div style="width:52px;height:52px;border-radius:14px;background:${b.c}1A;display:grid;place-items:center;font-size:25px">${b.em}</div>
      <div style="flex:1;min-width:200px"><h2 style="font-size:21px">${b.name}</h2>
      <div style="color:var(--muted);font-size:13.5px">${bs.answered}/${bs.total} javob berildi${bs.na?` · ${bs.na} ta N/A`:""}</div></div>
      <div style="text-align:right"><div style="font-size:30px;font-weight:800;color:${pcolor(bs.pct)}">${bs.pct}%</div>
      <div style="font-size:12px;color:var(--muted)">blok natijasi</div></div>
    </div>
    ${pendingIn(b).length?`<div class="note">Bu blokda «HA» deb belgilangan ${pendingIn(b).length} ta mezon bo‘yicha dalil kiritilmagan. Har bir «HA» javobi dalil bilan tasdiqlanishi shart — dalil turini tanlang va havola yoki izoh yozing. Aks holda keyingi blokka o‘tib bo‘lmaydi.</div>`:""}
    ${b.subs.map((sb,si)=>`<div class="sub">
      <div class="sub-h"><h4>${sb.s}</h4>${b.ind?'<span class="tag">SOHA MODULI</span>':''}</div>
      ${sb.q.map((q,qi)=>qCard(b.id,si,qi,q)).join("")}
    </div>`).join("")}
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">
      ${prevNext(bl,b)}
      <button class="btn ghost" onclick="go('dash')">Dashboardni ko‘rish</button>
      <button class="btn ghost" onclick="printScreen()">🖨 Audit varaqasini chop etish</button>
    </div>
  </div>`;
  return `<section class="screen"><div class="wrap"><div class="audit">${side}${body}</div></div></section>`;
}
function prevNext(bl,b){
  const i=bl.findIndex(x=>x.id===b.id);
  const pend=pendingIn(b);
  let h="";
  if(i>0)h+=`<button class="btn ghost" onclick="S.curBlock='${bl[i-1].id}';render();window.scrollTo(0,0)">← Oldingi blok</button>`;
  if(i<bl.length-1){
    h+= pend.length
      ? `<button class="btn" onclick="warnEv(${pend.length})" style="background:var(--gray)">Keyingi blok →</button>`
      : `<button class="btn" onclick="S.curBlock='${bl[i+1].id}';render();window.scrollTo(0,0)">Keyingi blok →</button>`;
  }
  return h;
}
/* HA javobi berilgan, lekin dalil kiritilmagan savollar */
function needEv(a){return a && a.v==="HA" && (!a.ev || a.ev==="Tanlanmagan" || !(a.note||"").trim());}
function pendingIn(b){
  return allQ().filter(q=>q.block.id===b.id && needEv(S.ans[q.id]));
}
function pendingAll(){return allQ().filter(q=>needEv(S.ans[q.id]));}
function warnEv(n){alert("«HA» deb belgilangan "+n+" ta mezon bo‘yicha dalil kiritilmagan.\n\nHar bir «HA» javobi uchun dalil turini tanlang va dalil havolasi yoki izohini yozing. Shundan keyin keyingi blokka o‘tish mumkin bo‘ladi.");}
function qCard(bid,si,qi,q){
  const id=qid(bid,si,qi);
  const a=S.ans[id]||{};
  const wc=q[1]>=5?'w5':q[1]>=4?'w4':'';
  const wl=q[1]>=5?'KRITIK':q[1]>=4?'MUHIM':q[1]>=3?'O‘RTA':'PAST';
  const need=needEv(a);
  return `<div class="q ${q[1]>=5?'crit':''} ${a.v?'ans':''} ${need?'needev':''}">
    <div class="q-top"><div class="q-txt"><p>${q[0]}</p>${q[2]?`<div class="q-why">Nima uchun: ${q[2]}</div>`:""}</div>
      <span class="w-badge ${wc}">${wl}</span></div>
    <div class="opts">
      ${["HA","QISMAN","YO'Q","BILMAYMAN","N/A"].map(v=>
        `<button class="opt ${a.v===v?'on':''}" data-v="${v}" onclick="setAns('${id}','${v.replace(/'/g,"\\'")}')">${v==="N/A"?"QO‘LLANILMAYDI":v}</button>`).join("")}
    </div>
    ${a.v==="HA"?`<div class="ev-box ${need?'need':''}">
      <div class="ev-lb">${need?'⚠ Dalil talab qilinadi — «HA» javobi isbotlanishi shart':'✓ Dalil kiritildi'}</div>
      <div class="q-extra">
        <select onchange="setEv('${id}',this.value)">
          ${["Tanlanmagan","Tasdiqlangan hujjat","Screenshot","CRM / tizimdan hisobot","Google Sheets / dashboard","Shartnoma","SOP yoki reglament","Statistika","Real jarayon ko‘rsatildi"].map(o=>`<option ${a.ev===o?'selected':''}>${o}</option>`).join("")}
        </select>
        <input placeholder="Dalil havolasi yoki qisqa izoh (majburiy)" value="${(a.note||'').replace(/"/g,'&quot;')}" oninput="setNote('${id}',this.value)" onblur="render()">
      </div></div>`:""}
    ${a.v&&a.v!=="HA"&&a.v!=="N/A"?`<div class="q-extra">
      <select onchange="setEv('${id}',this.value)">
        ${["Dalil yo‘q","Faqat og‘zaki","Qarama-qarshi ma’lumot","Qisman hujjatlangan"].map(o=>`<option ${a.ev===o?'selected':''}>${o}</option>`).join("")}
      </select>
      <input placeholder="Izoh (ixtiyoriy)" value="${(a.note||'').replace(/"/g,'&quot;')}" oninput="setNote('${id}',this.value)">
    </div>`:""}
  </div>`;
}
function setAns(id,v){
  const old=S.ans[id]||{};
  S.ans[id]={v, ev: v==="HA"?(old.v==="HA"?old.ev:"Tanlanmagan"):(old.v!=="HA"&&old.ev?old.ev:"Dalil yo‘q"), note: old.note||""};
  render();
}
function setEv(id,v){if(S.ans[id])S.ans[id].ev=v;}
function setNote(id,v){if(S.ans[id])S.ans[id].note=v;}

/* ---- Dashboard ---- */
function vDash(){
  const ov=overall(), lv=level(ov.pct), bl=blocks();
  const comp=ov.total?Math.round(ov.answered/ov.total*1000)/10:0;
  const pr=problems();
  const p0=pr.filter(x=>x.pr==="P0").length,p1=pr.filter(x=>x.pr==="P1").length;
  const qw=quickWins();
  const scored=bl.map(b=>({b,s:blockScore(b)}));
  const sorted=[...scored].sort((a,b)=>a.s.pct-b.s.pct);
  if(ov.answered===0) return `<section class="screen"><div class="wrap"><div class="card pad empty"><span class="em">📊</span>
    <h3>Dashboard hali bo‘sh</h3><p style="margin:8px 0 16px">Kamida bir nechta savolga javob bering — natija avtomatik shakllanadi.</p>
    <button class="btn" onclick="go('audit')">Auditga o‘tish</button></div></div></section>`;
  return `<section class="screen"><div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:18px">
    <div><h1 style="font-size:28px">${S.profile.name||"Kompaniya"} — diagnostika natijasi</h1>
    <p style="color:var(--muted)">${S.profile.date} · ${INDUSTRIES.find(i=>i.k===S.ind).n} yo‘nalishi</p></div>
    <button class="btn" onclick="go('proposal')">Tijorat taklifiga o‘tish →</button>
  </div>
  ${comp<100?`<div class="note">Audit yakunlanmagan: ${ov.total} mezondan ${ov.answered} tasiga javob berilgan (${comp}%). Natijalar dastlabki hisoblanadi va qolgan javoblar kiritilgach o‘zgarishi mumkin.</div>`:""}
  ${dashKpis()}
  ${dashCharts()}
  <div class="two" style="margin-top:18px">
    <div class="card pad"><h3 style="margin-bottom:12px">Eng zaif 5 blok</h3>
      <table>${sorted.slice(0,5).map(x=>`<tr><td><b>${x.b.name}</b><div style="color:var(--muted);font-size:12.5px">${x.s.answered}/${x.s.total} javob</div></td>
      <td style="text-align:right;font-weight:800;color:${pcolor(x.s.pct)}">${x.s.pct}%</td></tr>`).join("")}</table></div>
    <div class="card pad"><h3 style="margin-bottom:12px">TOP 10 muammo</h3>
      <table>${pr.slice(0,10).map(p=>`<tr><td><span class="pill ${p.pr}">${p.pr}</span> <b style="font-size:13px">${p.problem}</b>
      <div style="color:var(--muted);font-size:12px">${p.block.name}</div></td></tr>`).join("")||"<tr><td>Muammo aniqlanmadi</td></tr>"}</table></div>
  </div>

  <div class="card pad" style="margin-top:18px"><h3 style="margin-bottom:6px">Impact / Effort matritsasi</h3>
    <p style="color:var(--muted);font-size:13px;margin-bottom:12px">Yuqori-chap burchak — quick wins zonasi: katta ta’sir, kam kuch.</p>
    ${matrix(pr)}
  </div>
  <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">
    <button class="btn ghost" onclick="go('audit')">← Auditga qaytish</button>
    <button class="btn ghost" onclick="printScreen()">🖨 Dashboardni chop etish</button>
    <button class="btn" onclick="go('problems')">Muammolar va yechimlar →</button>
  </div>
  </div></section>`;
}
function matrix(pr){
  const W=560,H=300,pad=40;
  const pts=pr.slice(0,60).map(p=>{
    const x=pad+( (6-p.ef)-1 )/4*(W-pad*2);
    const y=H-pad-((p.ip-1)/4)*(H-pad*2);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${p.pr==='P0'?'#F0384B':p.pr==='P1'?'#F5A524':p.pr==='P2'?'#2F62EE':'#A7B0C0'}" opacity=".8"><title>${p.problem}</title></circle>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:640px;height:auto">
    <rect x="${pad}" y="${pad}" width="${(W-pad*2)/2}" height="${(H-pad*2)/2}" fill="#E4F8F0"/>
    <rect x="${pad}" y="${pad}" width="${W-pad*2}" height="${H-pad*2}" fill="none" stroke="#E4E8F0"/>
    <line x1="${W/2}" y1="${pad}" x2="${W/2}" y2="${H-pad}" stroke="#E4E8F0"/>
    <line x1="${pad}" y1="${H/2}" x2="${W-pad}" y2="${H/2}" stroke="#E4E8F0"/>
    <text x="${pad+8}" y="${pad+16}" font-size="11" fill="#15B67A" font-weight="700">QUICK WINS</text>
    <text x="${W/2+8}" y="${pad+16}" font-size="11" fill="#7A869A">Katta loyihalar</text>
    <text x="${pad}" y="${H-12}" font-size="11" fill="#7A869A">← oson</text>
    <text x="${W-pad-40}" y="${H-12}" font-size="11" fill="#7A869A">murakkab →</text>
    <text x="6" y="${pad+10}" font-size="11" fill="#7A869A">katta ta’sir</text>
    ${pts}</svg>`;
}

/* ---- Muammolar ---- */
function dashKpis(){
  const ov=overall(),lv=level(ov.pct),pr=problems();
  const comp=ov.total?Math.round(ov.answered/ov.total*1000)/10:0;
  return `<div class="kpis">
    <div class="kpi"><div class="lb">Umumiy tizim darajasi</div><div class="vl" style="color:${pcolor(ov.pct)}">${ov.pct}%</div>
      <span class="lvl" style="background:${lv.bg};color:${lv.c}">${lv.n}</span></div>
    <div class="kpi"><div class="lb">Audit to‘liqligi</div><div class="vl">${comp}%</div><div class="sb">${ov.answered} / ${ov.total} mezon${ov.na?` · ${ov.na} ta N/A`:""}</div></div>
    <div class="kpi"><div class="lb">Kritik muammolar</div><div class="vl" style="color:var(--red)">${pr.filter(x=>x.pr==="P0").length}</div><div class="sb">P0 — darhol hal qilinishi kerak</div></div>
    <div class="kpi"><div class="lb">Yuqori prioritet</div><div class="vl" style="color:var(--amber)">${pr.filter(x=>x.pr==="P1").length}</div><div class="sb">P1 — 60 kun ichida</div></div>
    <div class="kpi"><div class="lb">Quick wins</div><div class="vl" style="color:var(--green)">${quickWins().length}</div><div class="sb">Yuqori ta’sir, past murakkablik</div></div>
  </div>`;
}
function dashCharts(){
  const scored=blocks().map(b=>({b,s:blockScore(b)}));
  return `<div class="two" style="margin-top:18px">
    <div class="card pad"><h3 style="margin-bottom:14px">Bloklar bo‘yicha natija</h3>
      <div class="bars">${scored.map(x=>`<div class="bar-row"><div>
        <div class="nm">${x.b.em} ${x.b.name}</div>
        <div class="bar-track"><i style="width:${x.s.pct}%;background:${pcolor(x.s.pct)}"></i></div>
      </div><div class="pv" style="color:${pcolor(x.s.pct)}">${x.s.pct}%</div></div>`).join("")}</div>
    </div>
    <div class="card pad"><h3 style="margin-bottom:6px">Tizim profili</h3>
      <p style="color:var(--muted);font-size:13px;margin-bottom:8px">Radar diagrammasi bloklar orasidagi nomutanosiblikni ko‘rsatadi.</p>
      ${radarSVG()}
    </div>
  </div>
  <div class="card pad" style="margin-top:18px"><h3 style="margin-bottom:14px">Bloklar heatmap</h3>
    <div class="heat">${scored.map(x=>`<div class="hc" style="background:${pcolor(x.s.pct)}">
      <span>${x.b.name}</span><b>${x.s.pct}%</b></div>`).join("")}</div>
    <div style="display:flex;gap:16px;margin-top:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted)">
      <span>0–40% kritik/zaif</span><span>41–60% rivojlanmoqda</span><span>61–80% boshqariladi</span><span>81–100% tizimlashtirilgan</span>
    </div>
  </div>`;
}
function radarSVG(){
  const bl=blocks(), n=bl.length, R=110, C=140;
  const pts=bl.map((b,i)=>{
    const a=-Math.PI/2+i*2*Math.PI/n, v=blockScore(b).pct/100;
    return {x:C+Math.cos(a)*R*v, y:C+Math.sin(a)*R*v, ax:C+Math.cos(a)*R, ay:C+Math.sin(a)*R, lx:C+Math.cos(a)*(R+18), ly:C+Math.sin(a)*(R+18), b};
  });
  const rings=[.25,.5,.75,1].map(r=>`<polygon points="${bl.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return (C+Math.cos(a)*R*r).toFixed(1)+","+(C+Math.sin(a)*R*r).toFixed(1)}).join(" ")}" fill="none" stroke="#E4E8F0"/>`).join("");
  return `<svg viewBox="0 0 ${C*2} ${C*2}" style="width:100%;max-width:400px;height:auto;display:block;margin:0 auto">
    ${rings}
    ${pts.map(p=>`<line x1="${C}" y1="${C}" x2="${p.ax.toFixed(1)}" y2="${p.ay.toFixed(1)}" stroke="#EEF1F6"/>`).join("")}
    <polygon points="${pts.map(p=>p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ")}" fill="#2F62EE33" stroke="#2F62EE" stroke-width="2"/>
    ${pts.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#2F62EE"/>`).join("")}
    ${pts.map(p=>`<text x="${p.lx.toFixed(1)}" y="${p.ly.toFixed(1)}" font-size="9" fill="#7A869A" text-anchor="middle">${p.b.em}</text>`).join("")}
  </svg>`;
}
function drawRadar(){}
function vProblems(){
  const groups=rootGroups();
  const f=S.pfilter;
  const list=groups.filter(g=>f==="all"||g.pr===f||(f==="QW"&&g.sub.ip>=4&&g.sub.ef<=2));
  if(!groups.length) return `<section class="screen"><div class="wrap"><div class="card pad empty"><span class="em">✅</span>
    <h3>Muammo aniqlanmadi</h3><p style="margin-top:8px">Javob berilgan mezonlar bo‘yicha «yo‘q» yoki «qisman» holat topilmadi.</p></div></div></section>`;
  return `<section class="screen"><div class="wrap">
  <h1 style="font-size:28px;margin-bottom:6px">Muammolar, ildiz sabablar va yechimlar</h1>
  <p style="color:var(--muted);margin-bottom:16px">Bir xil ildiz sababdan kelib chiqqan mezonlar bitta sistemaviy muammo sifatida guruhlangan.</p>
  <div class="filters">
    ${[["all","Barchasi"],["P0","P0 — kritik"],["P1","P1 — yuqori"],["P2","P2 — o‘rta"],["P3","P3 — past"],["QW","Quick wins"]].map(x=>
      `<button class="${f===x[0]?'on':''}" onclick="S.pfilter='${x[0]}';render()">${x[1]}</button>`).join("")}
  </div>
  ${list.map(g=>{
    const srv=SERVICES[g.sub.srv];
    return `<div class="pcard">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
        <span class="pill ${g.pr}">${g.pr}</span>
        <b style="font-size:16px">${g.sub.s}</b>
        <span style="color:var(--muted);font-size:13px">${g.block.em} ${g.block.name}</span>
        <span style="margin-left:auto;color:var(--muted);font-size:12.5px">${g.items.length} ta mezon bajarilmagan</span>
      </div>
      <div class="pchain">
        <div class="pstep"><div class="lb">Belgi</div><p>${g.items.slice(0,2).map(i=>i.symptom).join("; ")}${g.items.length>2?` va yana ${g.items.length-2} ta`:""}</p></div>
        <div class="pstep"><div class="lb">Ildiz sabab</div><p>${g.sub.rc}</p></div>
        <div class="pstep"><div class="lb">Biznesga ta’siri</div><p>${g.sub.im}</p></div>
        <div class="pstep" style="background:var(--blue-l)"><div class="lb" style="color:var(--blue)">Bajarilishi kerak</div><p>${taskText(g.sub)}</p></div>
      </div>
      <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;font-size:13px">
        <div><b>Deliverable:</b> ${g.sub.dl}</div>
        <div><b>Maqsad KPI:</b> ${g.sub.kpi}</div>
        <div><b>Mas’ul:</b> ${g.sub.ow}</div>
        <div><b>Muddat:</b> ${g.sub.dy} kun</div>
        ${srv?`<div><b>Tegishli xizmat:</b> ${srv.n}</div>`:""}
      </div>
      <details style="margin-top:10px"><summary style="cursor:pointer;font-size:13px;color:var(--blue);font-weight:700">Bajarilmagan mezonlar ro‘yxati</summary>
        <table style="margin-top:8px"><tr><th>Mezon</th><th style="width:100px">Javob</th><th style="width:130px">Dalil</th></tr>
        ${g.items.map(i=>`<tr><td>${i.symptom.split(": ").slice(1).join(": ")}</td><td>${i.v}</td><td>${i.ev}</td></tr>`).join("")}</table>
      </details>
    </div>`}).join("")}
  <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn ghost" onclick="go('dash')">← Dashboard</button>
  <button class="btn ghost" onclick="printScreen()">🖨 Muammolarni chop etish</button>
  <button class="btn" onclick="go('roadmap')">30/60/90 rejaga o‘tish →</button></div>
  </div></section>`;
}

/* ---- Roadmap ---- */
/* ---- Vazifa matni: aniq buyruq shaklida ---- */
function taskText(sub){
  return `${sub.so} ishlab chiqilsin va joriy qilinsin`;
}
function stageGroups(){
  const g=rootGroups();
  const w0=g.filter(x=>x.pr==="P0"||(x.sub.ip>=4&&x.sub.ef<=2));
  const w1=g.filter(x=>!w0.includes(x)&&x.pr==="P1");
  const w2=g.filter(x=>!w0.includes(x)&&!w1.includes(x));
  return [w0,w1,w2];
}
function dtFrom(d){const st=new Date(S.profile.date||new Date());const x=new Date(st);x.setDate(x.getDate()+d);return x.toISOString().slice(0,10);}
function stageTable(arr,from,to){
  if(!arr.length)return `<p style="color:var(--muted)">Bu bosqichga vazifa tushmadi.</p>`;
  return `<table><tr><th style="width:30px">№</th><th>Bajarilishi kerak bo‘lgan vazifa</th><th style="width:70px">Prioritet</th><th style="width:120px">Mas’ul</th><th style="width:104px">Deadline</th><th style="width:150px">Nazorat KPI</th></tr>
  ${arr.map((x,i)=>`<tr><td>${i+1}</td>
    <td><b>${taskText(x.sub)}</b><div style="color:var(--muted);font-size:12px">Sabab: ${x.sub.rc}. Natija: ${x.sub.dl}</div></td>
    <td><span class="pill ${x.pr}">${x.pr}</span></td><td>${x.sub.ow}</td>
    <td>${dtFrom(Math.min(to,from+x.sub.dy))}</td><td style="font-size:12.5px">${x.sub.kpi}</td></tr>`).join("")}</table>`;
}
function roadmapTables(){
  const [w0,w1,w2]=stageGroups();
  const s=(t,sub,arr,c,f,to)=>`<div style="margin:16px 0">
    <h3 style="color:${c}">${t} <span style="color:var(--muted);font-weight:600;font-size:13px">· ${sub} · ${dtFrom(f)} — ${dtFrom(to)} · ${arr.length} vazifa</span></h3>
    ${stageTable(arr,f,to)}</div>`;
  return s("0–30 kun · Nazoratni tiklash","Kritik muammolar va tez natija beruvchi ishlar",w0,"#F0384B",0,30)
       + s("31–60 kun · Tizimlarni qurish","SOP, CRM, KPI, dashboard",w1,"#B87608",30,60)
       + s("61–90 kun · Avtomatlashtirish va optimallashtirish","Avtomatika, AI, trening, nazorat",w2,"#15B67A",60,90);
}
function vRoadmap(){
  const g=rootGroups();
  if(!g.length)return `<section class="screen"><div class="wrap"><div class="card pad empty"><span class="em">🗓️</span><h3>Reja uchun ma’lumot yetarli emas</h3><p style="margin-top:8px">Avval auditni to‘ldiring.</p></div></div></section>`;
  const [w0,w1,w2]=stageGroups();
  const stage=(t,sub,arr,c,from,to)=>`<div class="card pad" style="margin-bottom:16px">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
      <div style="width:8px;height:34px;border-radius:99px;background:${c}"></div>
      <div><h3>${t}</h3><div style="color:var(--muted);font-size:13px">${sub} · ${dtFrom(from)} — ${dtFrom(to)}</div></div>
      <div style="margin-left:auto;font-weight:800;color:${c}">${arr.length} vazifa</div></div>
    ${stageTable(arr,from,to)}</div>`;
  return `<section class="screen"><div class="wrap">
  <h1 style="font-size:28px;margin-bottom:6px">30 / 60 / 90 kunlik bajarish rejasi</h1>
  <p style="color:var(--muted);margin-bottom:18px">Har bir qator — bajarilishi shart bo‘lgan aniq vazifa, mas’uli va muddati bilan.</p>
  ${stage("0–30 kun · Nazoratni tiklash","Kritik muammolar va quick wins",w0,"var(--red)",0,30)}
  ${stage("31–60 kun · Tizimlarni qurish","SOP, CRM, KPI, dashboard",w1,"var(--amber)",30,60)}
  ${stage("61–90 kun · Avtomatlashtirish va optimallashtirish","Avtomatika, AI, trening, nazorat",w2,"var(--green)",60,90)}
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost" onclick="go('problems')">← Muammolar</button>
  <button class="btn ghost" onclick="printScreen()">🖨 Rejani chop etish</button>
  <button class="btn" onclick="go('proposal')">Tijorat taklifi →</button></div>
  </div></section>`;
}

/* ---- Tijorat taklifi ---- */
function initServices(){
  const rec=recommended();
  if(Object.keys(S.services).length===0) rec.slice(0,8).forEach(r=>S.services[r.key]=true);
}
function toggleSrv(k){S.services[k]=!S.services[k];render();}
function setDisc(v){S.discount=Math.max(0,Math.min(100,+v||0));render();}
function vProposal(){
  const ov=overall();
  if(ov.answered===0)return `<section class="screen"><div class="wrap"><div class="card pad empty"><span class="em">🧾</span><h3>Taklif uchun ma’lumot yetarli emas</h3><p style="margin-top:8px">Avval auditni to‘ldiring.</p><button class="btn" style="margin-top:14px" onclick="go('audit')">Auditga o‘tish</button></div></div></section>`;
  initServices();
  const lv=level(ov.pct), bl=blocks(), rec=recommended(), g=rootGroups();
  const comp=Math.round(ov.answered/ov.total*1000)/10;
  const cnt={HA:0,QISMAN:0,"YO'Q":0,BILMAYMAN:0,"N/A":0};
  allQ().forEach(q=>{const a=S.ans[q.id];if(a&&a.v)cnt[a.v]++;});
  const chosen=Object.keys(S.services).filter(k=>S.services[k]);
  const sum=chosen.reduce((a,k)=>a+SERVICES[k].p,0);
  const total=Math.round(sum*(1-S.discount/100));
  const na="Ma’lumot taqdim etilmagan";
  const P=k=>S.profile[k]&&String(S.profile[k]).trim()?S.profile[k]:na;

  const picker=`<div class="card pad no-print" style="margin-bottom:20px">
    <h3 style="margin-bottom:4px">Taklifga kiritiladigan xizmatlar</h3>
    <p style="color:var(--muted);font-size:13.5px;margin-bottom:12px">Diagnostika natijasiga ko‘ra tavsiya etilganlari belgilangan. Kerakli xizmatlarni qo‘shing yoki olib tashlang.</p>
    ${Object.keys(SERVICES).map(k=>{const s=SERVICES[k];const r=rec.find(x=>x.key===k);
      return `<label class="svc-row" style="cursor:pointer">
        <input type="checkbox" ${S.services[k]?'checked':''} onchange="toggleSrv('${k}')" style="width:18px;height:18px;accent-color:#2F62EE">
        <span><b>${s.n}</b> ${r?'<span class="pill P0" style="background:var(--green)">Tavsiya etiladi</span>':''}
        <small>${s.d}${s.src===2?' · narx Toshkent bozoridagi taxminiy qiymat asosida':''}</small></span>
        <span class="pr">${fmt(s.p)}</span></label>`}).join("")}
    <div style="display:flex;gap:14px;align-items:center;margin-top:14px;flex-wrap:wrap">
      <div class="fld" style="max-width:180px"><label>Chegirma, %</label><input type="number" min="0" max="100" value="${S.discount}" oninput="setDisc(this.value)"></div>
      <button class="btn" onclick="printScreen()" style="margin-top:14px">📄 PDF qilib chiqarish</button>
      <div style="color:var(--muted);font-size:12.5px;margin-top:14px;max-width:360px">Chop etish oynasida «Printer» sifatida <b>«Save as PDF» / «PDF sifatida saqlash»</b> ni tanlang. Hujjatga dashboard, muammolar, vazifalar rejasi va narxlar birgalikda chiqadi.</div>
    </div>
  </div>`;

  const doc=`<div class="doc" id="doc">
    <div class="doc-hd">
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

    <h2>1. Diagnostika dashboardi</h2>
    <p>${P('name')} kompaniyasida ${INDUSTRIES.find(i=>i.k===S.ind).n} yo‘nalishi bo‘yicha tizimli diagnostika o‘tkazildi. Tekshiruv ${bl.length} ta boshqaruv bloki va ${ov.total} ta mezonni qamrab oldi. Javoblar taqsimoti: bajarilgan — ${cnt.HA}, qisman — ${cnt.QISMAN}, bajarilmagan — ${cnt["YO'Q"]}, noma’lum — ${cnt.BILMAYMAN}, qo‘llanilmaydi — ${cnt["N/A"]}.</p>
    ${dashKpis()}
    ${dashCharts()}
    <p style="margin-top:14px"><b>Xulosa:</b> ${ov.pct}% tizimlashuv darajasi kompaniyada sezilarli tizim bo‘shliqlari mavjudligini ko‘rsatmoqda. Eng zaif bloklar — ${bl.map(b=>({b,p:blockScore(b).pct})).sort((a,b)=>a.p-b.p).slice(0,3).map(x=>`${x.b.name} (${x.p}%)`).join(", ")}.</p>
    ${comp<100?`<div class="note">Audit ${comp}% to‘ldirilgan. Qolgan ${ov.total-ov.answered} ta mezon bo‘yicha ma’lumot taqdim etilmagan — natija yakuniy emas.</div>`:""}

    <h2>2. Bloklar bo‘yicha natija</h2>
    <table><tr><th>Blok</th><th style="width:110px">Javob berildi</th><th style="width:80px">Natija</th><th style="width:150px">Holat</th></tr>
    ${bl.map(b=>{const s=blockScore(b);const l=level(s.pct);
      return `<tr><td><b>${b.name}</b></td><td>${s.answered}/${s.total}</td>
      <td style="font-weight:800;color:${pcolor(s.pct)}">${s.pct}%</td>
      <td><span class="pill" style="background:${l.bg};color:${l.c}">${l.n}</span></td></tr>`}).join("")}</table>

    <h2>3. Eng kritik muammolar va ularning biznesga ta’siri</h2>
    ${g.slice(0,8).map((x,i)=>`<div style="margin-bottom:16px">
      <h3>${i+1}. ${x.sub.s} <span class="pill ${x.pr}">${x.pr}</span></h3>
      <p><b>Ildiz sabab:</b> ${x.sub.rc}</p>
      <p><b>Biznesga ta’siri:</b> ${x.sub.im}</p>
      <p><b>Dalil:</b> ${x.items.length} ta mezon bajarilmagan yoki qisman bajarilgan (${x.block.name}).</p>
    </div>`).join("")}

    <h2>4. Bajarilishi kerak bo‘lgan ishlar</h2>
    <p>Quyidagi ishlar diagnostika natijasidan kelib chiqib belgilandi. Har bir qator — bajarilishi shart bo‘lgan aniq vazifa.</p>
    <table><tr><th style="width:34px">№</th><th>Bajarilishi kerak bo‘lgan vazifa</th><th style="width:70px">Prioritet</th><th style="width:120px">Mas’ul</th><th style="width:70px">Muddat</th></tr>
    ${g.slice(0,14).map((x,i)=>`<tr><td>${i+1}</td>
      <td><b>${taskText(x.sub)}</b><div style="color:var(--muted);font-size:12.5px">Natija (deliverable): ${x.sub.dl}. Nazorat KPI: ${x.sub.kpi}.</div></td>
      <td><span class="pill ${x.pr}">${x.pr}</span></td><td>${x.sub.ow}</td><td>${x.sub.dy} kun</td></tr>`).join("")}</table>

    <h2>5. 30 / 60 / 90 kunlik bajarish jadvali</h2>
    ${roadmapTables()}

    <h2>6. Amalga oshirish bosqichlari</h2>
    <div class="stage"><div class="no">1</div><div><h3>Yasab berish</h3>
      <p>Diagnostikada aniqlangan bo‘shliqlar bo‘yicha kerakli tizimlar, hujjatlar va reglamentlar ishlab chiqiladi.</p></div></div>
    <div class="stage"><div class="no">2</div><div><h3>Joriy qilish va o‘rgatish</h3>
      <p>Tizimlar amaliyotga tatbiq etiladi, xodimlar ulardan foydalanishga o‘rgatiladi, mas’ullar va muddatlar biriktiriladi.</p></div></div>
    <div class="stage"><div class="no">3</div><div><h3>Kuzatish va optimallashtirish</h3>
      <p>KPI orqali tizimning real ishlashi kuzatiladi, chetlanishlar tuzatiladi va jarayonlar optimallashtiriladi.</p></div></div>

    <h2>7. Umumiy muddat</h2>
    <p>Ishlar 30 / 60 / 90 kunlik bosqichlarga taqsimlanadi: 0–30 kun — kritik muammolar va tez natija beruvchi ishlar; 31–60 kun — asosiy tizimlarni qurish; 61–90 kun — avtomatlashtirish, trening va nazorat. Aniq jadval «30/60/90» bo‘limida keltirilgan.</p>

    <h2>8. Xizmatlar va narxlar</h2>
    ${chosen.length?chosen.map(k=>{const s=SERVICES[k];
      return `<div class="svc-row"><span style="color:var(--blue);font-weight:800">✓</span>
      <span><b>${s.n}</b><small>${s.d}</small></span><span class="pr">${fmt(s.p)}</span></div>`}).join("")
      :`<p>Xizmat tanlanmagan.</p>`}
    ${chosen.length?`<div class="total"><div>
      <div style="font-size:13px;color:var(--muted);font-weight:700">JAMI${S.discount?` (chegirma ${S.discount}% hisobga olingan, asl summa ${fmt(sum)})`:""}</div>
      <div style="font-size:12.5px;color:var(--muted)">${chosen.length} ta xizmat</div></div>
      <div class="t">${fmt(total)}</div></div>`:""}
    <p style="font-size:12.5px;color:var(--muted);margin-top:10px">Narxlar 2026-yil avgust holatiga ko‘rsatilgan.${chosen.some(k=>SERVICES[k].src===2)?" Ayrim xizmatlar narxi Toshkent bozoridagi taxminiy qiymat asosida hisoblangan va yakuniy kelishuvda aniqlashtiriladi.":""}</p>

    <h2>9. Kutiladigan natija</h2>
    <p>Quyida joriy holat va maqsadli ko‘rsatkichlar keltirilgan. Natijalar kafolat sifatida emas, o‘lchanadigan maqsad sifatida belgilanadi.</p>
    <table><tr><th>Yo‘nalish</th><th style="width:110px">Joriy holat</th><th style="width:120px">Maqsad</th><th>O‘lchash usuli</th></tr>
    ${bl.map(b=>({b,p:blockScore(b).pct})).filter(x=>x.p<80).sort((a,b)=>a.p-b.p).slice(0,7).map(x=>{
      const t=Math.min(85,Math.max(x.p+20,60));
      return `<tr><td><b>${x.b.name}</b></td><td>${x.p}%</td><td>${t}%</td><td style="font-size:12.5px">Shu metodika bo‘yicha takroriy diagnostika (90 kundan keyin)</td></tr>`}).join("")}
    </table>
    <p style="font-size:12.5px;color:var(--muted);margin-top:10px">Diagnostika natijasi tizim bo‘shliqlarini ko‘rsatadi. Tizim darajasi va tushum o‘sishi o‘rtasidagi bevosita sababiy bog‘liqlik isbotlanmagani sababli daromad o‘sishi bo‘yicha aniq raqamli va’dalar berilmaydi.</p>

    <h2>10. Kelishuv</h2>
    <div style="display:flex;justify-content:space-between;gap:30px;margin-top:26px;flex-wrap:wrap">
      <div style="flex:1;min-width:200px"><div style="border-bottom:1px solid var(--ink);height:44px"></div>
        <div style="font-size:13px;color:var(--muted);margin-top:6px">Tizim Markaz vakili</div></div>
      <div style="flex:1;min-width:200px"><div style="border-bottom:1px solid var(--ink);height:44px"></div>
        <div style="font-size:13px;color:var(--muted);margin-top:6px">${P('name')} vakili</div></div>
    </div>
  </div>`;
  return `<section class="screen"><div class="wrap">${picker}${doc}</div></section>`;
}

/* ============================================================
   8. CHOP ETISH / PDF
   ============================================================ */
const LOGO_SVG=`<svg viewBox="0 0 100 92" style="width:44px;height:44px"><path fill="#2F62EE" fill-rule="evenodd" d="M4,0 H96 A4,4 0 0 1 100,4 V72 A6,6 0 0 1 98,76 L88,87 A5,5 0 0 1 80,87 L72,78 A7,7 0 0 0 66,76 H34 A7,7 0 0 0 28,78 L20,87 A5,5 0 0 1 12,87 L2,76 A6,6 0 0 1 0,72 V4 A4,4 0 0 1 4,0 Z M14,14 H35 C41,14 43,29 50,29 C57,29 59,14 65,14 H86 V62 C78,62 72,64 68,68 L50,85 L32,68 C28,64 22,62 14,62 Z"/></svg>`;
function pHead(title,sub){
  const nm=(S.profile.name||"").trim()||"Kompaniya nomi ko‘rsatilmagan";
  return `<div class="p-head">
    <div class="brand">${LOGO_SVG}<b>Tizim<br>Markaz</b></div>
    <div style="text-align:right">
      <div class="p-title">${title}</div>
      <div class="p-name">${nm}</div>
      <div class="p-meta">${sub||""}${sub?" · ":""}Sana: ${S.profile.date||"—"} · O‘tkazuvchi: ${(S.profile.auditor||"").trim()||"Tizim Markaz"}</div>
    </div></div>`;
}
function pFoot(){
  return `<div class="p-foot"><span>Tizim Markaz — ${kind==="ejm"?"EJM":"biznes"} diagnostika tizimi</span><span>${(S.profile.name||"").trim()||""} · ${S.profile.date||""}</span></div>`;
}
function printProfileDoc(){
  const na="Ma’lumot taqdim etilmagan";
  const P=k=>S.profile[k]&&String(S.profile[k]).trim()?String(S.profile[k]).replace(/\n/g,"<br>"):`<span style="color:#A7B0C0">${na}</span>`;
  const rows=[["Kompaniya nomi","name"],["Faoliyat sohasi","industry"],["Biznes modeli","model"],["Mahsulot yoki xizmatlari","products"],
    ["Necha yildan beri ishlaydi","years"],["Xodimlar soni","staff"],["Filiallar soni","branches"],["Hudud","region"],
    ["Mijozlar soni","clients"],["Oylik tushum diapazoni","revenue"],["O‘rtacha chek","check"],["Asosiy sotuv kanallari","channels"],
    ["CRM mavjudmi","crm"],["ERP mavjudmi","erp"],["Rahbarning 3 ta og‘riqli nuqtasi","pains"],["Keyingi 12 oylik maqsad","goal"]];
  return pHead("Kompaniya profili","Yo‘nalish: "+INDUSTRIES.find(i=>i.k===S.ind).n)+
    `<table>${rows.map(r=>`<tr><td style="width:230px;color:var(--muted);font-weight:700">${r[0]}</td><td>${P(r[1])}</td></tr>`).join("")}</table>`+pFoot();
}
function printAuditDoc(){
  const bl=blocks();
  return pHead("Audit varaqasi","Yo‘nalish: "+INDUSTRIES.find(i=>i.k===S.ind).n)+
   bl.map((b,bi)=>{
    const s=blockScore(b);
    return `<div class="${bi?'page-break':''}" style="margin-bottom:20px">
      <h2 style="font-size:17px;border-bottom:2px solid ${b.c};padding-bottom:6px;margin-bottom:4px">${b.em} ${b.name}
        <span style="float:right;color:${pcolor(s.pct)}">${s.pct}%</span></h2>
      <div style="color:var(--muted);font-size:12px;margin-bottom:8px">${s.answered}/${s.total} javob berildi${s.na?` · ${s.na} ta qo‘llanilmaydi`:""}</div>
      ${b.subs.map((sb,si)=>`<h3 style="font-size:13.5px;margin:12px 0 5px">${sb.s}</h3>
      <table><tr><th style="width:26px">№</th><th>Mezon</th><th style="width:58px">Og‘irlik</th><th style="width:74px">Javob</th><th style="width:120px">Dalil</th><th style="width:150px">Izoh</th></tr>
      ${sb.q.map((q,qi)=>{const a=S.ans[qid(b.id,si,qi)]||{};
        const c=a.v==="HA"?"#15B67A":a.v==="QISMAN"?"#F5A524":a.v==="YO'Q"?"#F0384B":a.v==="BILMAYMAN"?"#7C4DFF":"#A7B0C0";
        return `<tr><td>${qi+1}</td><td>${q[0]}</td><td>${q[1]}</td>
        <td style="font-weight:800;color:${a.v?c:'#A7B0C0'}">${a.v==="N/A"?"QO‘LLANILMAYDI":(a.v||"— javobsiz")}</td>
        <td style="font-size:11px">${a.v?(a.ev||"—"):"—"}</td><td style="font-size:11px">${(a.note||"").replace(/</g,"&lt;")||"—"}</td></tr>`}).join("")}
      </table>`).join("")}</div>`}).join("")+pFoot();
}
function printDashDoc(){
  const ov=overall(),pr=problems(),bl=blocks();
  const comp=ov.total?Math.round(ov.answered/ov.total*1000)/10:0;
  return pHead("Diagnostika dashboardi","Yo‘nalish: "+INDUSTRIES.find(i=>i.k===S.ind).n)+
  (comp<100?`<div class="note">Audit ${comp}% to‘ldirilgan — natija dastlabki hisoblanadi.</div>`:"")+
  dashKpis()+dashCharts()+
  `<h2 style="font-size:17px;margin-top:20px">Bloklar bo‘yicha natija</h2>
   <table><tr><th>Blok</th><th style="width:110px">Javob berildi</th><th style="width:70px">Natija</th><th style="width:140px">Holat</th></tr>
   ${bl.map(b=>{const s=blockScore(b),l=level(s.pct);
     return `<tr><td><b>${b.name}</b></td><td>${s.answered}/${s.total}</td><td style="font-weight:800;color:${pcolor(s.pct)}">${s.pct}%</td>
     <td><span class="pill" style="background:${l.bg};color:${l.c}">${l.n}</span></td></tr>`}).join("")}</table>
   <h2 style="font-size:17px;margin-top:20px">TOP 10 muammo</h2>
   <table><tr><th style="width:26px">№</th><th>Muammo</th><th style="width:70px">Prioritet</th><th style="width:150px">Blok</th></tr>
   ${pr.slice(0,10).map((p,i)=>`<tr><td>${i+1}</td><td>${p.problem}</td><td><span class="pill ${p.pr}">${p.pr}</span></td><td>${p.block.name}</td></tr>`).join("")||"<tr><td colspan=4>Muammo aniqlanmadi</td></tr>"}</table>`
  +pFoot();
}
function printProblemsDoc(){
  const g=rootGroups();
  return pHead("Muammolar, ildiz sabablar va yechimlar","Jami "+g.length+" ta sistemaviy muammo")+
  g.map((x,i)=>`<div class="pcard" style="margin-bottom:14px">
    <h3 style="font-size:14.5px">${i+1}. ${x.sub.s} <span class="pill ${x.pr}">${x.pr}</span>
      <span style="color:var(--muted);font-weight:600;font-size:12px"> · ${x.block.name}</span></h3>
    <table style="margin-top:6px">
      <tr><td style="width:150px;color:var(--muted);font-weight:700">Belgi</td><td>${x.items.slice(0,3).map(i2=>i2.symptom).join("; ")}${x.items.length>3?` va yana ${x.items.length-3} ta mezon`:""}</td></tr>
      <tr><td style="color:var(--muted);font-weight:700">Ildiz sabab</td><td>${x.sub.rc}</td></tr>
      <tr><td style="color:var(--muted);font-weight:700">Biznesga ta’siri</td><td>${x.sub.im}</td></tr>
      <tr><td style="color:var(--muted);font-weight:700">Bajarilishi kerak</td><td><b>${taskText(x.sub)}</b></td></tr>
      <tr><td style="color:var(--muted);font-weight:700">Natija (deliverable)</td><td>${x.sub.dl}</td></tr>
      <tr><td style="color:var(--muted);font-weight:700">Nazorat KPI</td><td>${x.sub.kpi}</td></tr>
      <tr><td style="color:var(--muted);font-weight:700">Mas’ul / muddat</td><td>${x.sub.ow} · ${x.sub.dy} kun</td></tr>
    </table></div>`).join("")+pFoot();
}
function printRoadmapDoc(){
  return pHead("30 / 60 / 90 kunlik bajarish rejasi","Har bir qator — bajarilishi shart bo‘lgan vazifa")+roadmapTables()+pFoot();
}
function printScreen(){
  const area=document.getElementById('printarea');
  let html="";
  switch(S.screen){
    case "profile": case "intro": case "industry": html=printProfileDoc(); break;
    case "audit": html=printAuditDoc(); break;
    case "dash": html=printDashDoc(); break;
    case "problems": html=printProblemsDoc(); break;
    case "roadmap": html=printRoadmapDoc(); break;
    case "proposal":
      const d=document.getElementById('doc');
      html = d ? d.innerHTML : printDashDoc();
      break;
  }
  if(S.screen!=="intro" && S.screen!=="profile" && S.screen!=="industry" && overall().answered===0){
    alert("Chop etish uchun ma’lumot yetarli emas. Avval auditni to‘ldiring.");return;
  }
  area.innerHTML=`<div class="doc" style="border:0;box-shadow:none;padding:0">${html}</div>`;
  setTimeout(()=>{window.print(); setTimeout(()=>{area.innerHTML="";},600);},60);
}

/* ============================================================
   9. SAQLASH / OCHISH
   ============================================================ */
function saveFile(){
  const data={v:1,profile:S.profile,ind:S.ind,ans:S.ans,services:S.services,discount:S.discount};
  const b=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(b);
  a.download=(S.profile.name||"diagnostika").replace(/[^\wа-яa-zA-Z0-9-]/g,"_")+"_"+(S.profile.date||"")+".json";
  a.click();URL.revokeObjectURL(a.href);
}
function loadFile(e){
  const f=e.target.files[0]; if(!f)return;
  const r=new FileReader();
  r.onload=()=>{try{
    const d=JSON.parse(r.result);
    S.profile=Object.assign(S.profile,d.profile||{});
    S.ind=d.ind||"universal"; S.ans=d.ans||{}; S.services=d.services||{}; S.discount=d.discount||0;
    S.screen="dash"; render();
  }catch(err){alert("Faylni o‘qib bo‘lmadi. To‘g‘ri JSON fayl tanlang.");}};
  r.readAsText(f); e.target.value="";
}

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
const __api={blocks,qid,allQ,scoreOf,blockScore,overall,level,pcolor,problems,quickWins,rootGroups,recommended,fmt,go,renderNav,render,vIntro,allQCount,F,vProfile,nextFromProfile,vIndustry,vAudit,prevNext,needEv,pendingIn,pendingAll,warnEv,qCard,setAns,setEv,setNote,vDash,matrix,dashKpis,dashCharts,radarSVG,drawRadar,vProblems,taskText,stageGroups,dtFrom,stageTable,roadmapTables,vRoadmap,initServices,toggleSrv,setDisc,vProposal,pHead,pFoot,printProfileDoc,printAuditDoc,printDashDoc,printProblemsDoc,printRoadmapDoc,printScreen,saveFile,loadFile};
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
