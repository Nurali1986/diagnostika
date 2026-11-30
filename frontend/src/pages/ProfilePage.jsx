import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { sharedProfile, setupPatch } from '../lib/setup.js';

const FIELDS = [
  ['name', 'Kompaniya nomi *', 'Masalan: Alfa Group'],
  ['industry', 'Faoliyat sohasi', 'Masalan: chakana savdo'],
  ['model', 'Biznes modeli', null, ['B2C', 'B2B', 'B2G', 'Aralash']],
  ['products', 'Mahsulot yoki xizmatlari', 'Asosiy yo‘nalishlar'],
  ['years', 'Necha yildan beri ishlaydi', '', 'number'],
  ['staff', 'Xodimlar soni', '', 'number'],
  ['branches', 'Filiallar soni', '', 'number'],
  ['region', 'Hudud', 'Masalan: Toshkent shahri'],
  ['clients', 'Mijozlar soni (bazada)', ''],
  ['revenue', 'Oylik tushum diapazoni', 'Masalan: 300–500 mln so‘m'],
  ['check', 'O‘rtacha chek', 'Masalan: 1 200 000 so‘m'],
  ['channels', 'Asosiy sotuv kanallari', 'Instagram, tavsiya, Telegram...'],
  ['crm', 'CRM mavjudmi', null, ['Yo‘q', 'Bor', 'Qisman']],
  ['erp', 'ERP mavjudmi', null, ['Yo‘q', 'Bor', 'Qisman']],
  ['date', 'Diagnostika sanasi', '', 'date'],
  ['auditor', 'Diagnostikani o‘tkazuvchi', ''],
];

// Kompaniya profili — CJM va EJM uchun umumiy (1-qadam)
export default function ProfilePage() {
  const { diag, update } = useDiag();
  const nav = useNavigate();
  const [p, setP] = useState(() => sharedProfile(diag));
  const [err, setErr] = useState('');

  const set = (k, v) => {
    const next = { ...p, [k]: v };
    setP(next);
    update(setupPatch(diag, { profile: next }));
    if (k === 'name' && v.trim()) setErr('');
  };

  const next = () => {
    if (!(p.name || '').trim()) { setErr('Kompaniya nomini kiriting.'); return; }
    update(setupPatch(diag, { profile: p }), { immediate: true });
    nav('../yonalish');
  };

  return (
    <section className="screen"><div className="wrap">
      <div className="steps-hd"><span className="on">1. Kompaniya profili</span><span>2. Yo‘nalish</span><span>3. CJM va EJM diagnostika</span></div>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Kompaniya profili</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
        Diagnostikadan oldin kompaniya haqida boshlang‘ich ma’lumotlarni to‘ldiring. Bu ma’lumotlar CJM va EJM diagnostikasi uchun umumiy.
        Ma’lumot bo‘lmasa maydonni bo‘sh qoldiring — hisobotda «Ma’lumot taqdim etilmagan» deb ko‘rsatiladi.
      </p>
      <div className="card pad">
        <div className="grid2">
          {FIELDS.map(([k, lbl, ph, t]) => (
            <div className="fld" key={k}><label>{lbl}</label>
              {Array.isArray(t)
                ? <select value={p[k]} onChange={e => set(k, e.target.value)}>{t.map(o => <option key={o}>{o}</option>)}</select>
                : <input type={t || 'text'} value={p[k] || ''} placeholder={ph || ''} onChange={e => set(k, e.target.value)} />}
            </div>
          ))}
        </div>
        <div className="grid2" style={{ marginTop: 16 }}>
          <div className="fld"><label>Rahbarning eng katta 3 ta og‘riqli nuqtasi</label>
            <textarea placeholder={'1. ...\n2. ...\n3. ...'} value={p.pains || ''} onChange={e => set('pains', e.target.value)} /></div>
          <div className="fld"><label>Keyingi 12 oylik maqsad</label>
            <textarea placeholder="Masalan: tushumni 2 barobar oshirish, 3 ta filial ochish" value={p.goal || ''} onChange={e => set('goal', e.target.value)} /></div>
        </div>
        {err && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422', marginTop: 14 }}>{err}</div>}
        <div style={{ marginTop: 20 }}><button className="btn" onClick={next}>Keyingi: yo‘nalishni tanlash →</button></div>
      </div>
    </div></section>
  );
}
