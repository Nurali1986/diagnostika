import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { sharedProfile, setupPatch, INDUSTRIES } from '../lib/setup.js';
import { Steps, FunnelGoalForm } from './FunnelSetupPage.jsx';
import { ENABLED_INDUSTRIES } from './IndustryPage.jsx';

/* Kompaniya profili — CJM va EJM uchun umumiy (1-qadam). Kompaniya nomi va og'riqli nuqtalardan tashqari
   hamma maydon tanlanadi: biznes egasi faqat belgilaydi. Yo'nalish ham shu yerda tanlanadi. */

// Yo'nalishga qarab mahsulot / xizmat turlari
const PRODUCTS = {
  oquv: ['Oflayn kurslar', 'Onlayn kurslar', 'Guruh darslari', 'Individual darslar', 'Chet tillari', 'IELTS / CEFR / SAT tayyorlov',
    'Abituriyentlarni tayyorlash', 'Maktabga tayyorlov', 'Maktab fanlari', 'IT va dasturlash', 'Kasbiy kurslar', 'Bolalar to‘garaklari', 'Korporativ treninglar'],
  _: ['Mahsulot sotish', 'Xizmat ko‘rsatish', 'Onlayn savdo', 'Oflayn savdo', 'Obuna / abonement', 'Loyihaviy ishlar'],
};
const CHANNELS = ['Instagram', 'Telegram', 'Facebook', 'TikTok', 'YouTube', 'Veb-sayt', 'Tavsiya (sarafan radio)', 'Google / Yandex reklama',
  'Ko‘cha reklamasi (banner)', 'Flayer va tarqatma', 'Maktab va OTMlar bilan hamkorlik', 'Hamkorlar', 'Qo‘ng‘iroq (call-markaz)', '2GIS / Google Maps'];
const SELECTS = {
  model: ['B2C', 'B2B', 'B2G', 'Aralash'],
  years: ['1 yildan kam', '1–3 yil', '3–5 yil', '5–10 yil', '10 yildan ko‘p'],
  staff: ['1–5', '6–15', '16–30', '31–50', '51–100', '100 dan ko‘p'],
  branches: ['Filial yo‘q (1 ta joy)', '2', '3–5', '6–10', '10 dan ko‘p'],
  region: ['Toshkent shahri', 'Toshkent viloyati', 'Andijon', 'Buxoro', 'Farg‘ona', 'Jizzax', 'Xorazm', 'Namangan', 'Navoiy', 'Qashqadaryo',
    'Qoraqalpog‘iston', 'Samarqand', 'Sirdaryo', 'Surxondaryo', 'Bir nechta hudud', 'Onlayn (butun O‘zbekiston)'],
  revenue: ['50 mln so‘mgacha', '50–100 mln so‘m', '100–300 mln so‘m', '300–500 mln so‘m', '500 mln – 1 mlrd so‘m', '1 mlrd so‘mdan ko‘p'],
  crm: ['Yo‘q', 'Bor', 'Qisman'],
  erp: ['Yo‘q', 'Bor', 'Qisman'],
  auditor: ['O‘zim (biznes egasi)', 'Tizim Markaz'],
};
const LABEL = {
  model: 'Biznes modeli', years: 'Necha yildan beri ishlaydi', staff: 'Xodimlar soni', branches: 'Filiallar soni', region: 'Hudud',
  revenue: 'Oylik tushum', crm: 'CRM mavjudmi', erp: 'ERP mavjudmi', auditor: 'Diagnostikani o‘tkazuvchi',
};
const split = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);

// Ro'yxatdan tanlash; avval qo'lda yozilgan qiymat ro'yxatda bo'lmasa ham saqlanib ko'rinadi
const Pick = ({ k, value, onChange }) => {
  const opts = SELECTS[k], v = value || '';
  return (
    <select value={v} onChange={e => onChange(e.target.value)}>
      {!opts.includes(v) && <option value={v}>{v || 'Tanlang…'}</option>}
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
};
// Bir nechtasini belgilash (chiplar); qiymat «a, b, c» ko'rinishida saqlanadi — hisobotlar avvalgidek o'qiydi
const Chips = ({ options, value, onChange }) => {
  const cur = split(value);
  const all = [...options, ...cur.filter(x => !options.includes(x))];
  const tog = o => onChange(prev => { const c = split(prev); return (c.includes(o) ? c.filter(x => x !== o) : [...c, o]).join(', '); });
  return <div className="pf-chips">{all.map(o => <button type="button" key={o} className={cur.includes(o) ? 'on' : ''} onClick={() => tog(o)}>{cur.includes(o) ? '✓ ' : ''}{o}</button>)}</div>;
};

export default function ProfilePage() {
  const { diag, update } = useDiag();
  const nav = useNavigate();
  const [p, setPState] = useState(() => sharedProfile(diag));
  const pRef = useRef(p); // eng oxirgi holat — ketma-ket tez bosishlarda ham qiymat yo'qolmasin
  const setP = n => { pRef.current = n; setPState(n); };
  const chosen = (diag.cjm || {}).ind || (diag.ejm || {}).ind;
  const [ind, setInd] = useState(() => (chosen && chosen !== 'universal' ? chosen : ENABLED_INDUSTRIES[0]));
  const [err, setErr] = useState('');
  const indName = k => INDUSTRIES.find(i => i.k === k)?.n || '';

  const save = (next, k = ind, immediate = false) => update(setupPatch(diag, { profile: { ...next, industry: next.industry || indName(k) }, ind: k }), immediate ? { immediate: true } : undefined);
  const set = (k, v) => {
    const next = { ...pRef.current, [k]: typeof v === 'function' ? v(pRef.current[k]) : v };
    setP(next); save(next);
    if (k === 'name' && String(next.name).trim()) setErr('');
  };
  const pickInd = k => {
    if (!ENABLED_INDUSTRIES.includes(k) && k !== chosen) return;
    const next = { ...pRef.current, industry: indName(k) };
    setInd(k); setP(next); save(next, k);
  };

  const next = () => {
    if (!(p.name || '').trim()) { setErr('Kompaniya nomini kiriting.'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    save({ ...p, industry: p.industry || indName(ind) }, ind, true);
    nav('../cjm');
  };

  return (
    <section className="screen"><div className="wrap">
      <Steps at={0} nav={nav} />
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Kompaniya profili</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
        Kompaniya haqida boshlang‘ich ma’lumotlarni belgilang — ko‘p vaqt olmaydi, deyarli hammasi tanlanadi. Bu ma’lumotlar CJM va EJM diagnostikasi uchun umumiy.
      </p>
      <div className="card pad pf">
        <div className="grid2">
          <div className="fld"><label>Kompaniya nomi *</label>
            <input value={p.name || ''} placeholder="Masalan: Alfa o‘quv markazi" onChange={e => set('name', e.target.value)} /></div>
          <div className="fld"><label>Yo‘nalish</label>
            <select value={ind} onChange={e => pickInd(e.target.value)}>
              {INDUSTRIES.map(i => {
                const on = ENABLED_INDUSTRIES.includes(i.k) || i.k === chosen;
                return <option key={i.k} value={i.k} disabled={!on}>{i.n}{on ? '' : ' — tez orada'}</option>;
              })}
            </select></div>
        </div>

        <div className="fld pf-sec"><label>Mahsulot yoki xizmatlari <small>— bir nechtasini belgilang</small></label>
          <Chips options={PRODUCTS[ind] || PRODUCTS._} value={p.products} onChange={v => set('products', v)} /></div>

        <div className="grid2 pf-sec">
          {['model', 'years', 'staff', 'branches', 'region', 'revenue', 'crm', 'erp'].map(k => (
            <div className="fld" key={k}><label>{LABEL[k]}</label><Pick k={k} value={p[k]} onChange={v => set(k, v)} /></div>
          ))}
        </div>

        <div className="fld pf-sec"><label>Asosiy sotuv kanallari <small>— mijozlar qayerdan keladi</small></label>
          <Chips options={CHANNELS} value={p.channels} onChange={v => set('channels', v)} /></div>

        <div className="grid2 pf-sec">
          <div className="fld"><label>Diagnostika sanasi</label><input type="date" value={p.date || ''} onChange={e => set('date', e.target.value)} /></div>
          <div className="fld"><label>{LABEL.auditor}</label><Pick k="auditor" value={p.auditor} onChange={v => set('auditor', v)} /></div>
        </div>

        <div className="fld pf-sec"><label>Rahbarning eng katta 3 ta og‘riqli nuqtasi <small>— ixtiyoriy</small></label>
          <textarea placeholder={'1. ...\n2. ...\n3. ...'} value={p.pains || ''} onChange={e => set('pains', e.target.value)} /></div>

        {/* Hozirgi voronka raqamlari va 12 oylik maqsad — Dashboard voronkasi shu raqamlardan quriladi */}
        <div className="fs-sec"><FunnelGoalForm onProfile={patch => { const n = { ...pRef.current, ...patch }; setP(n); save(n); }} /></div>
        {err && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422', marginTop: 14 }}>{err}</div>}
        <div style={{ marginTop: 20 }}><button className="btn" onClick={next}>Diagnostikani boshlash →</button></div>
      </div>
    </div></section>
  );
}
