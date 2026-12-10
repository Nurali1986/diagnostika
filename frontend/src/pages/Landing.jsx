import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { TIERS } from '../lib/tiers.js';
import Logo from '../components/Logo.jsx';
import '../styles/landing.css';

/* Bosh sahifa (landing) — tizimga kirmagan mehmonlar uchun tijorat taklifi.
   «Bepul diagnostika» → ro'yxatdan o'tish (biznes egasi), pastda konsultatsiya uchun ariza formasi. */

const L = '/landing/';
const PHONE = '+998 71 200 06 16';

const STATS = [
  ['12', 'yillik tajriba', 'o‘quv markazlarni tizimlashtirishda'],
  ['350+', 'o‘quv markaz rahbari', 'Tizim Markaz kursini tamomlagan'],
  ['20+', 'tizimlashtirilgan biznes', 'qarzdan foydaga chiqqanlari bilan'],
  ['200+', 'rahbarlar klubi', 'yopiq hamjamiyat a’zolari'],
];

const PAINS = [
  ['📉', 'O‘quvchilar ketib qolyapti', 'Har oy yangi o‘quvchi keladi, lekin umumiy soni o‘smaydi — qayerda yo‘qotayotganingiz ko‘rinmaydi.'],
  ['📣', 'Reklama bor — natija yo‘q', 'Pul sarflanadi, ko‘rishlar ko‘p, lekin murojaat va shartnomalar kam.'],
  ['👤', 'Hammasi rahbar bo‘ynida', 'Siz bir kun bo‘lmasangiz — ish to‘xtaydi. Jamoa mustaqil ishlamaydi.'],
  ['🧮', 'Raqamlar yo‘q', 'Qaysi kanal ishlayapti, konversiya qancha, qo‘shimcha o‘quvchi qancha pul keltiradi — noma’lum.'],
];

const FEATURES = [
  ['🧭', 'CJM diagnostika', 'Mijoz yo‘li: reklamani ko‘rgandan to shartnoma, qayta sotuv va tavsiyagacha — har bir bosqichdagi to‘siqlar.'],
  ['👥', 'EJM diagnostika', 'Xodim yo‘li: yollash, o‘qitish, motivatsiya, KPI va nazorat — jamoa nega natija bermayotgani.'],
  ['📊', 'Voronka dashboard', 'Hozirgi holat va maqsad yonma-yon: har bir bosqichda qancha mijoz kerak va qayerda yo‘qolmoqda.'],
  ['🚧', 'Bottleneck', 'O‘sishni eng ko‘p to‘xtatayotgan bitta tor joy — birinchi navbatda nimani tuzatish kerak.'],
  ['🔍', 'Muammolar ro‘yxati', 'Har bir muammo sababi, ta’siri va ustuvorligi bilan — taxmin emas, javoblar asosida.'],
  ['🗓️', '30 / 60 / 90 kunlik yechim', 'Aniq vazifalar, mas’ul, muddat va nazorat KPI bilan tayyor bajarish rejasi.'],
];

const STEPS = [
  ['1', '35 ta savol', 'Ro‘yxatdan o‘tmasdan CJM va EJM savollariga «Ha / Qisman / Yo‘q» deb javob bering.'],
  ['2', 'Natijani oching', '«Natijani ko‘rish» bosilganda 1 daqiqada ro‘yxatdan o‘tasiz — javoblar saqlanadi.'],
  ['3', 'Profil va raqamlar', 'Yo‘nalish, o‘quvchilar soni, voronka va 12 oylik maqsad — faqat belgilaysiz.'],
  ['4', 'Natija va yechim', 'Dashboard, bottleneck, muammolar va 30/60/90 kunlik reja — darhol.'],
];

const CASES = [
  ['O‘quv markazi', '1 yil', '40 mln', '480 mln', 'so‘m · oylik aylanma', '×12'],
  ['«Habel» o‘quv markazi', '9 oy', '50', '370', 'o‘quvchi', '×7,4'],
  ['«Grand Edu» o‘quv markazi', '13 oy', '180', '400', 'o‘quvchi', '×2,2'],
  ['Media Tech', '1,5 yil', '$500', '$5 000', 'oyiga', '×10'],
  ['Akfa hamkori', '3 oy', '$30K', '$105K', 'oylik aylanma', '×3,5'],
];

const PARTNERS = [['btm.png', 'BTM'], ['markaz-club.png', 'Markaz Club'], ['sarbon.png', 'Sarbon universiteti'], ['joymee.jpg', 'Joymee'],
  ['boostu.jpg', 'BoostU'], ['bps.jpg', 'Best Plast Service'], ['ustudy.jpg', 'uStudy'], ['wellwin.jpg', 'WellWin']];

const FAQ = [
  ['Bepul diagnostika haqiqatan bepulmi?', 'Ha. Ro‘yxatdan o‘tasiz va 35 ta eng muhim savol bo‘yicha natija, dashboard va 30/60/90 kunlik rejani to‘lovsiz olasiz. Chuqurroq tahlil kerak bo‘lsa — tarifni keyin tanlaysiz.'],
  ['Qancha vaqt oladi?', 'Profil va raqamlar 5–7 daqiqa, savollar 10–15 daqiqa. Javoblar saqlanib boradi — bir necha marta kirib davom ettirsa bo‘ladi.'],
  ['Ma’lumotlarim kimga ko‘rinadi?', 'Faqat sizga va siz ruxsat bergan Tizim Markaz mutaxassisiga. Ma’lumotlar uchinchi shaxslarga berilmaydi.'],
  ['Faqat o‘quv markazlar uchunmi?', 'Hozircha platforma o‘quv markazlariga moslangan. Boshqa yo‘nalishlar (savdo, xizmat, klinika va b.) tez orada qo‘shiladi — hozir ham konsultatsiyaga yozilishingiz mumkin.'],
  ['Natijadan keyin nima qilaman?', 'Rejadagi vazifalarni o‘zingiz bajarishingiz yoki Tizim Markaz jamoasi bilan birga joriy etishingiz mumkin — buning uchun pastdagi formadan konsultatsiyaga yoziling.'],
];

const REVENUES = ['50 mln so‘mgacha', '50–100 mln so‘m', '100–300 mln so‘m', '300–500 mln so‘m', '500 mln – 1 mlrd so‘m', '1 mlrd so‘mdan ko‘p', 'Hali biznesim yo‘q'];

// Bosh sahifadagi kichik dashboard ko'rinishi (rasm emas — haqiqiy voronka uslubida)
const MINI = [['Reklamani ko‘rgan', 35000, 120000], ['Qiziqqan', 2000, 5400], ['Murojaat', 1200, 2200], ['Shartnoma', 195, 392]];
function MiniDash() {
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (
    <div className="ld-mini" aria-hidden="true">
      <div className="ld-mini-h"><span className="dot r" /><span className="dot y" /><span className="dot g" /><b>Biznes Diagnostika Dashboard</b></div>
      <div className="ld-mini-cols">
        {[['HOZIRGI HOLAT', 1, 'cur'], ['MAQSAD · 12 oy', 2, 'tgt']].map(([t, i, c]) => (
          <div key={c} className={'ld-mini-f ' + c}>
            <div className="ld-mini-t">{t}</div>
            {MINI.map((r, k) => <div key={k} className="ld-mini-row" style={{ width: (100 - k * 17) + '%' }}><span>{r[0]}</span><b>{fmt(r[i])}</b></div>)}
            <div className="ld-mini-tot">{c === 'cur' ? 'O‘quvchilar: 200' : 'Maqsad: 400 · +100%'}</div>
          </div>
        ))}
      </div>
      <div className="ld-mini-foot"><span>🚧 Bottleneck: <b>Murojaat → Diagnostika</b></span><span className="up">+160 mln so‘m / oy</span></div>
    </div>
  );
}

/* ---------- Tizim, CJM va EJM (Tizim Markaz metodikasi) ---------- */
const FLOORS = [['🎯', 'Maqsad', 'Raqamli, muddatli maqsad — hamma bir yo‘nalishga qaraydi'], ['📅', 'Rejalashtirish', 'Maqsad oylik, haftalik vazifalarga bo‘linadi'],
  ['✅', 'Standartlashtirish', 'Har bir ish bir xil sifatda bajariladigan qoida va skriptlar'], ['🔄', 'Biznes jarayon', 'Kim, qachon, nima qilishi aniq — rahbarsiz ham ishlaydi'],
  ['🌐', 'Onlaynlashtirish', 'Jarayonlar CRM va onlayn vositalarga ko‘chadi'], ['📊', 'Raqamlashtirish', 'Har bir bosqich o‘lchanadi: konversiya, KPI, hisobotlar'],
  ['⚙️', 'Avtomatlashtirish', 'Takroriy ishlarni tizim o‘zi bajaradi — jamoa o‘sishga ishlaydi']];

const CJM = [
  ['Tanilish', '#F04E37', ['Kanal (reklama)', 'Ma’lumot qoldirish']],
  ['Ishonch', '#F5B800', ['Qo‘ng‘iroq', 'Tashrif (jamoaviy / 1×1)', 'Ochiq dars']],
  ['Sotuv', '#7DC243', ['Shartnoma', 'To‘lov']],
  ['Qayta sotuv', '#2F9BEB', ['Asosiy dars', 'Qo‘shimcha dars', 'Hakaton, musobaqalar', 'Qayta to‘lov']],
  ['Tavsiya', '#9333EA', ['Stajirovka', 'Bitiruv marosimi', 'Ishga kirish', 'G‘amxo‘rlik']],
];
const EJM = [
  ['Tanilish', 'Awareness', '#F04E37', ['Jalb qilish', 'Ishonch', 'Murojaat']],
  ['Ishga olish', 'Recruiting', '#E11D48', ['Intervyu', 'Taklif (offer)']],
  ['Moslashish', 'Pre-boarding', '#F5B800', ['Adaptatsiya', 'Treyning']],
  ['Ishlash', 'On-boarding', '#F59E0B', ['Ishlash (KPI)', 'Tan olish', 'O‘sish']],
  ['Bo‘shash', 'Exit', '#10B981', ['Ushlab qolish', 'Bo‘shatish']],
  ['Keyin', 'Post-exit', '#14B8A6', ['Aloqa', 'Qaytish']],
];
const FACTORY = ['Maqsad', 'Reja', 'Standart', 'Org. struktura', 'EJM', 'KPI', 'Natija'];
const EJM_PLUS = [['🎯', 'Aniq maqsad', 'Har bir xodim va bo‘lim uchun aniq yo‘nalish'], ['📋', 'Shaffoflik', 'Baholash mezonlari ochiq va adolatli'],
  ['📈', 'Samaradorlik', 'KPI orqali natijalar o‘lchanadi va kuzatiladi'], ['🎓', 'Xodim rivoji', 'Kompetensiyalar rivojlanadi, malaka oshadi'],
  ['🤝', 'Motivatsiya', 'Adolatli baho va rag‘bat motivatsiyani oshiradi'], ['🛡️', 'Barqaror natija', 'Tizim uzluksiz ishlaydi va barqaror natija beradi']];

function TizimSection({ onStart }) {
  let n = 0, m = 0;
  return (
    <>
      <section className="ld-sec" id="tizim"><div className="ld-wrap ld-tizim">
        <div>
          <span className="ld-k">Tizim nima?</span>
          <h2>Tizim — bu 7 qavatli uy. Poydevorsiz tom qurilmaydi.</h2>
          <p className="ld-lead">Ko‘p rahbarlar darhol CRM, avtomatlashtirish yoki reklamadan boshlaydi — va natija bo‘lmaydi. Tizim pastdan yuqoriga quriladi: avval aniq maqsad, keyin reja va standartlar, so‘ng jarayonlar, va faqat shundan keyin onlayn, raqamli va avtomatik boshqaruv.</p>
          <p className="ld-mu" style={{ marginTop: 14, fontSize: 15 }}>Diagnostika qaysi qavat chala qolganini ko‘rsatadi — shuning uchun reja aynan sizning biznesingiz uchun tuziladi.</p>
        </div>
        <div className="ld-house" aria-label="Tizimning 7 qavati">
          <div className="ld-roof"><span>TIZIM</span></div>
          {[...FLOORS].reverse().map(([ic, t, d], i) => (
            <div className="ld-floor" key={t} style={{ '--i': i }}><b>{String(FLOORS.length - i).padStart(2, '0')}</b><span className="ic">{ic}</span><div><strong>{t}</strong><small>{d}</small></div></div>
          ))}
          <div className="ld-base" />
        </div>
      </div></section>

      <section className="ld-sec alt" id="xarita"><div className="ld-wrap">
        <div className="ld-hd"><span className="ld-k">Biznesning asosi bo‘lgan 2 muhim xarita</span><h2>CJM va EJM — mijoz va xodim yo‘li</h2>
          <p>Har qanday biznes ikki yo‘ldan iborat: mijoz sizni tanishidan tavsiya qilguncha bosib o‘tadigan yo‘l va xodim sizga kelganidan ketguncha bosib o‘tadigan yo‘l. Har bir bosqichdagi uzilish — yo‘qotilgan pul.</p></div>
        <div className="ld-g2m">
          <div className="ld-mapc cjm"><span className="ld-ic">👥</span><div><b>CJM</b><h3>Customer Journey Map</h3><p>Mijoz sayohat xaritasi — reklamadan shartnomagacha, qayta sotuv va tavsiyagacha.</p></div></div>
          <div className="ld-mapc ejm"><span className="ld-ic">💼</span><div><b>EJM</b><h3>Employee Journey Map</h3><p>Xodim sayohat xaritasi — topish, ishga olish, moslashish, natija va ushlab qolish.</p></div></div>
        </div>

        <h3 className="ld-maph"><span className="cjm">CJM</span> O‘quv markazida mijoz yo‘li — 5 bosqich, 15 nuqta</h3>
        <div className="ld-journey">{CJM.map(([t, c, pts]) => (
          <div className="ld-stage" key={t} style={{ '--c': c }}><div className="ld-stage-h">{t}</div>
            <ol>{pts.map(p => <li key={p}><i>{++n}</i>{p}</li>)}</ol></div>
        ))}</div>

        <h3 className="ld-maph"><span className="ejm">EJM</span> Xodim yo‘li — 6 bosqich, 13 nuqta</h3>
        <div className="ld-phases"><span style={{ gridColumn: 'span 2' }}>Ishga kirgungacha</span><span style={{ gridColumn: 'span 2' }}>Ish davrida</span><span style={{ gridColumn: 'span 2' }}>Ishdan ketganda</span></div>
        <div className="ld-journey six">{EJM.map(([t, en, c, pts]) => (
          <div className="ld-stage" key={t} style={{ '--c': c }}><div className="ld-stage-h">{t}<small>{en}</small></div>
            <ol>{pts.map(p => <li key={p}><i>{++m}</i>{p}</li>)}</ol></div>
        ))}</div>

        <div className="ld-factory">
          <div className="ld-factory-h"><b>EJM — xodimlar fabrikasi</b><span>Tasodifiy xodim emas, tizimli xodim yetishtirish modeli</span></div>
          <div className="ld-chain">{FACTORY.map((f, i) => <React.Fragment key={f}>{i > 0 && <i>→</i>}<span className={f === 'EJM' ? 'on' : ''}>{f}</span></React.Fragment>)}</div>
          <div className="ld-g6">{EJM_PLUS.map(([ic, t, d]) => <div key={t}><span>{ic}</span><b>{t}</b><small>{d}</small></div>)}</div>
        </div>

        <div className="ld-band" style={{ marginTop: 28 }}>
          <div><b>Sizning CJM va EJM’ingiz qaysi bosqichda uziladi?</b> 35 ta savolga javob bering — platforma har bir bosqich bo‘yicha ball qo‘yadi va eng zaif joyni ko‘rsatadi. Ro‘yxatdan o‘tish shart emas.</div>
          <button className="ld-btn" onClick={onStart}>Bepul tekshirish →</button>
        </div>
      </div></section>
    </>
  );
}

function ConsultForm() {
  const [f, setF] = useState({ name: '', phone: '+998 ', address: '', business: '', revenue: '', note: '', website: '' });
  const [st, setSt] = useState({ busy: false, err: '', ok: false });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const send = async e => {
    e.preventDefault(); setSt({ busy: true, err: '', ok: false });
    try { await api.publicConsult(f); setSt({ busy: false, err: '', ok: true }); }
    catch (x) { setSt({ busy: false, err: x.message, ok: false }); }
  };
  if (st.ok) return (
    <div className="ld-form ok"><div className="ld-ok-ic">✅</div><h3>Arizangiz qabul qilindi!</h3>
      <p>Tizim Markaz mutaxassisi 24 soat ichida <b>{f.phone}</b> raqamiga qo‘ng‘iroq qiladi.</p></div>
  );
  return (
    <form className="ld-form" onSubmit={send}>
      <h3>Konsultatsiyaga yozilish</h3>
      <p className="ld-mu">Ma’lumotlaringizni qoldiring — mutaxassis bog‘lanib, biznesingiz uchun keyingi qadamlarni aytib beradi.</p>
      <div className="ld-g2">
        <label>Ism va familiya *<input value={f.name} onChange={set('name')} required autoComplete="name" placeholder="Aliyev Vali" /></label>
        <label>Telefon *<input value={f.phone} onChange={set('phone')} required inputMode="tel" autoComplete="tel" placeholder="+998 90 123 45 67" /></label>
        <label>Biznes nomi<input value={f.business} onChange={set('business')} placeholder="Masalan: Alfa o‘quv markazi" /></label>
        <label>Manzil<input value={f.address} onChange={set('address')} placeholder="Shahar, tuman" /></label>
      </div>
      <label>Oylik aylanma
        <select value={f.revenue} onChange={set('revenue')}><option value="">Tanlang…</option>{REVENUES.map(r => <option key={r}>{r}</option>)}</select></label>
      <label>Xabar<textarea value={f.note} onChange={set('note')} placeholder="Qaysi masala bo‘yicha gaplashmoqchisiz? Qulay vaqt?" /></label>
      <input className="ld-hp" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" />
      {st.err && <div className="ld-err">{st.err}</div>}
      <button className="ld-btn big" disabled={st.busy}>{st.busy ? 'Yuborilmoqda…' : 'Konsultatsiyaga yozilish'}</button>
      <small className="ld-mu">Ma’lumotlaringiz faqat siz bilan bog‘lanish uchun ishlatiladi.</small>
    </form>
  );
}

export default function Landing({ onRegister, onLogin, user }) {
  const [faq, setFaq] = useState(0);
  const [menu, setMenu] = useState(false);
  useEffect(() => { document.title = 'Tizim Markaz — o‘quv markazingiz uchun bepul biznes diagnostika'; }, []);
  const go = id => e => { e.preventDefault(); setMenu(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };
  const n = k => (Number.isFinite(k) ? k : 'Barcha');

  return (
    <div className="ld">
      <header className="ld-nav"><div className="ld-wrap">
        <Logo />
        <nav className={menu ? 'open' : ''}>
          <a href="#tizim" onClick={go('tizim')}>Tizim</a>
          <a href="#xarita" onClick={go('xarita')}>CJM va EJM</a>
          <a href="#platforma" onClick={go('platforma')}>Platforma</a>
          <a href="#qanday" onClick={go('qanday')}>Qanday ishlaydi</a>
          <a href="#natijalar" onClick={go('natijalar')}>Natijalar</a>
          <a href="#tariflar" onClick={go('tariflar')}>Tariflar</a>
          <a href="#aloqa" onClick={go('aloqa')}>Aloqa</a>
        </nav>
        <div className="ld-nav-a">
          {user
            ? <a className="ld-btn" href="/bizneslar">👤 Kabinetim</a>
            : <><button className="ld-link" onClick={onLogin}>Kirish</button>
              <button className="ld-btn" onClick={onRegister}>Bepul diagnostika</button></>}
          <button className="ld-burger" onClick={() => setMenu(!menu)} aria-label="Menyu">☰</button>
        </div>
      </div></header>

      <section className="ld-hero"><div className="ld-wrap ld-hero-in">
        <div>
          <span className="ld-chip">O‘quv markazlari uchun · 12 yillik tajriba asosida</span>
          <h1>O‘quv markazingiz nega o‘smayapti? <em>20 daqiqada</em> bilib oling.</h1>
          <p className="ld-lead">Tizim Markaz 350+ o‘quv markaz rahbari bilan ishlab yig‘gan tajribani platformaga aylantirdi. Savollarga javob bering — platforma qayerda mijoz yo‘qotayotganingizni, o‘sishni nima to‘xtatayotganini va keyingi 90 kunda nima qilish kerakligini ko‘rsatadi.</p>
          <div className="ld-cta">
            <button className="ld-btn big" onClick={onRegister}>Bepul diagnostikadan o‘tish →</button>
            <a className="ld-btn ghost big" href="#aloqa" onClick={go('aloqa')}>Konsultatsiyaga yozilish</a>
          </div>
          <div className="ld-trust"><span>✓ To‘lovsiz</span><span>✓ Ro‘yxatdan o‘tmasdan boshlang</span><span>✓ Natija darhol</span></div>
        </div>
        <MiniDash />
      </div></section>

      <section className="ld-stats"><div className="ld-wrap ld-stats-in">
        {STATS.map(([v, t, s]) => <div key={t}><b>{v}</b><span>{t}</span><small>{s}</small></div>)}
      </div></section>

      <section className="ld-sec"><div className="ld-wrap">
        <div className="ld-hd"><span className="ld-k">Tanish holatmi?</span><h2>Ko‘p o‘quv markazlar bir xil to‘siqqa uriladi</h2>
          <p>Muammo odatda bitta joyda emas — mijoz yo‘lida ham, jamoada ham. Uni ko‘z bilan topish qiyin, diagnostika bilan esa aniq ko‘rinadi.</p></div>
        <div className="ld-g4">{PAINS.map(([i, t, d]) => <div className="ld-card pain" key={t}><span className="ld-ic">{i}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
      </div></section>

      <TizimSection onStart={onRegister} />

      <section className="ld-sec alt" id="platforma"><div className="ld-wrap">
        <div className="ld-hd"><span className="ld-k">Platforma</span><h2>Biznesingizning «qon tahlili» — bitta ekranda</h2>
          <p>Diagnostika taxmin bilan emas, yuzlab mezonlar asosida: mijoz yo‘li (CJM) va xodim yo‘li (EJM) bo‘yicha.</p></div>
        <div className="ld-g3">{FEATURES.map(([i, t, d]) => <div className="ld-card feat" key={t}><span className="ld-ic">{i}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
        <div className="ld-band">
          <div><b>Har bir qo‘shimcha o‘quvchi — qo‘shimcha pul.</b> Maqsadingizni kiriting: 200 o‘quvchidan 400 taga chiqish oyiga qancha qo‘shimcha tushum berishini, buning uchun voronkaning har bir bosqichida nechta mijoz kerakligini platforma o‘zi hisoblaydi.</div>
          <button className="ld-btn" onClick={onRegister}>Hisoblab ko‘rish →</button>
        </div>
      </div></section>

      <section className="ld-sec" id="qanday"><div className="ld-wrap">
        <div className="ld-hd"><span className="ld-k">Qanday ishlaydi</span><h2>4 qadam — va siz rejaga egasiz</h2></div>
        <div className="ld-steps">{STEPS.map(([k, t, d]) => <div key={k} className="ld-step"><span>{k}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
        <div style={{ textAlign: 'center', marginTop: 30 }}><button className="ld-btn big" onClick={onRegister}>Hoziroq boshlash — bepul</button></div>
      </div></section>

      <section className="ld-sec dark" id="natijalar"><div className="ld-wrap">
        <div className="ld-hd"><span className="ld-k">Natijalar</span><h2>Tizimlashtirilgan bizneslar raqamlarda</h2>
          <p>Diagnostika — har bir loyihaning birinchi qadami. Avval muammo aniqlanadi, keyin tizim quriladi va natija o‘lchanadi.</p></div>
        <div className="ld-cases">{CASES.map(([n, p, a, b, u, x]) => (
          <div className="ld-case" key={n}><div className="ld-case-h"><b>{n}</b><span>{p}</span></div>
            <div className="ld-case-n"><s>{a}</s><i>→</i><b>{b}</b></div><small>{u}</small><em>{x}</em></div>
        ))}</div>
        <div className="ld-photos">{['sahna', 'sinf', 'bitiruv', 'guruh', 'konsalting'].map(k => <img key={k} src={`${L}${k}.jpg`} alt="" loading="lazy" />)}</div>
      </div></section>

      <section className="ld-sec"><div className="ld-wrap ld-expert">
        <div className="ld-portrait"><img src={`${L}portret-cut.png`} alt="Axrolxo‘ja Raxmatxo‘jayev" loading="lazy" /></div>
        <div>
          <span className="ld-k">Metodika muallifi</span>
          <h2>Axrolxo‘ja Raxmatxo‘jayev</h2>
          <p className="ld-lead">Tizim Markaz asoschisi. O‘quv markazlarni tizimlashtirish bo‘yicha 12 yillik tajriba. Inqirozdagi — hatto 700 mln so‘m qarzga botgan yoki jamoasi tarqalib ketgan — markazlarni qarzdan foydaga olib chiqqan.</p>
          <ul className="ld-cred">
            <li><b>Asoschi</b> Tizim Markaz · Markaz Club · ARA Consulting</li>
            <li><b>Lektor</b> Sarbon universiteti — biznes boshqaruvi</li>
            <li><b>Mentor</b> Zo‘r TV «BRB Lift» loyihasi, biznes klublar</li>
            <li><b>Investor</b> Joymee, BoostU va 10+ biznes</li>
            <li><b>Ta’lim</b> JIDU · Tadbirkorlik oliy maktabi · Koreya MBA</li>
          </ul>
          <p className="ld-mu">Platformadagi har bir savol va har bir tavsiya — shu tajribadan, real o‘quv markazlarda sinalgan yechimlardan olingan.</p>
        </div>
      </div></section>

      <section className="ld-partners"><div className="ld-wrap">
        <span className="ld-k">Hamkorlik va loyihalar</span>
        <div className="ld-logos">{PARTNERS.map(([f, a]) => <img key={f} src={L + f} alt={a} title={a} loading="lazy" />)}</div>
      </div></section>

      <section className="ld-sec alt" id="tariflar"><div className="ld-wrap">
        <div className="ld-hd"><span className="ld-k">Tariflar</span><h2>Bepul boshlang — kerak bo‘lsa chuqurlashtiring</h2>
          <p>Tarif oshirilganda avvalgi javoblaringiz saqlanib qoladi.</p></div>
        <div className="ld-g4">{TIERS.map((t, i) => (
          <div className={'ld-card tier' + (i === 0 ? ' hot' : '')} key={t.key}>
            {i === 0 && <span className="ld-badge">Boshlash uchun</span>}
            <h3>{t.name}</h3><div className="ld-price">{t.price}</div><p>{t.note}</p>
            <ul><li><b>{n(t.cjm)}</b> CJM savoli</li><li><b>{n(t.ejm)}</b> EJM savoli</li><li>Dashboard, bottleneck, muammolar</li><li>30/60/90 kunlik yechim</li>{t.consult && <li><b>Jonli konsultatsiya</b></li>}</ul>
            {t.consult
              ? <a className="ld-btn ghost" href="#aloqa" onClick={go('aloqa')}>Kelishish</a>
              : <button className={'ld-btn' + (i === 0 ? '' : ' ghost')} onClick={onRegister}>{i === 0 ? 'Bepul boshlash' : 'Tanlash'}</button>}
          </div>
        ))}</div>
      </div></section>

      <section className="ld-sec"><div className="ld-wrap ld-faq-w">
        <div className="ld-hd" style={{ textAlign: 'left', margin: 0 }}><span className="ld-k">Savol-javob</span><h2>Ko‘p beriladigan savollar</h2></div>
        <div className="ld-faq">{FAQ.map(([q, a], i) => (
          <div key={q} className={'ld-q' + (faq === i ? ' on' : '')}><button onClick={() => setFaq(faq === i ? -1 : i)}>{q}<i>{faq === i ? '−' : '+'}</i></button>{faq === i && <p>{a}</p>}</div>
        ))}</div>
      </div></section>

      <section className="ld-sec dark" id="aloqa"><div className="ld-wrap ld-contact">
        <div>
          <span className="ld-k">Aloqa</span>
          <h2>Keling, biznesingizni tizimlashtiramiz</h2>
          <p className="ld-lead">Diagnostika natijasini mutaxassis bilan ko‘rib chiqish, tizimlashtirish yoki kurs bo‘yicha savolingiz bo‘lsa — ariza qoldiring yoki to‘g‘ridan-to‘g‘ri bog‘laning.</p>
          <ul className="ld-cont">
            <li>📞 <a href="tel:+998712000616">{PHONE}</a></li>
            <li>✈️ <a href="https://t.me/tizimmarkaz" target="_blank" rel="noreferrer">Telegram: @tizimmarkaz</a></li>
            <li>📸 <a href="https://www.instagram.com/tizimmarkaz/" target="_blank" rel="noreferrer">Instagram: @tizimmarkaz</a></li>
            <li>💬 <a href="mailto:tizimmarkaz@gmail.com">tizimmarkaz@gmail.com</a></li>
            <li>📍 Toshkent, Mirzo Ulug‘bek tumani, Mo‘minov ko‘chasi 4a</li>
          </ul>
          <button className="ld-btn big light" onClick={onRegister}>Yoki hoziroq bepul diagnostikadan o‘ting →</button>
        </div>
        <ConsultForm />
      </div></section>

      <footer className="ld-foot"><div className="ld-wrap">
        <span>{new Date().getFullYear()} · Tizim Markaz · Biznesni tizimlashtirish markazi</span>
        {user ? <span><a className="ld-link" href="/bizneslar">Kabinetim</a></span>
          : <span><button className="ld-link" onClick={onLogin}>Kirish</button> · <button className="ld-link" onClick={onRegister}>Ro‘yxatdan o‘tish</button></span>}
      </div></footer>
    </div>
  );
}
