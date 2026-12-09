import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useDiag } from './DiagLayout.jsx';

const fmtPhone = p => { const d = String(p || '').replace(/\D/g, ''); return d.length === 12 ? `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}` : p || ''; };

/* Aloqa formasi: ism-familiya, telefon, manzil (+ izoh). Konsultatsiya va tarif so'rovlari uchun umumiy. */
export function ContactForm({ kind, tier, title, submitLabel, onDone, onCancel, notePh }) {
  const { id } = useParams();
  const { user } = useAuth();
  const { diag } = useDiag();
  const prof = diag.cjm?.profile || {};
  const [f, setF] = useState({ name: user?.name || '', phone: fmtPhone(user?.phone || (/^998\d{9}$/.test(user?.login || '') ? user.login : '')), address: prof.region || '', note: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF({ ...f, [k]: v });
  const send = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const r = await api.sendRequest(id, { kind, tier, ...f }); onDone && onDone(r); }
    catch (x) { setErr(x.message); }
    finally { setBusy(false); }
  };
  return (
    <form className="card pad ct-form" onSubmit={send}>
      {title && <h3 style={{ marginBottom: 12 }}>{title}</h3>}
      <div className="grid2">
        <div className="fld"><label>Ism va familiya *</label><input value={f.name} onChange={e => set('name', e.target.value)} placeholder="Masalan: Aliyev Vali" required /></div>
        <div className="fld"><label>Telefon raqami *</label><input type="tel" value={f.phone} onChange={e => set('phone', e.target.value)} placeholder="+998 90 123 45 67" required /></div>
      </div>
      <div className="fld" style={{ marginTop: 12 }}><label>Manzil *</label><input value={f.address} onChange={e => set('address', e.target.value)} placeholder="Shahar, tuman, ko‘cha" required /></div>
      <div className="fld" style={{ marginTop: 12 }}><label>Izoh</label><textarea value={f.note} onChange={e => set('note', e.target.value)} placeholder={notePh || 'Qulay vaqt yoki savolingiz'} /></div>
      {err && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422', marginTop: 12 }}>{err}</div>}
      <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
        <button className="btn" disabled={busy}>{busy ? 'Yuborilmoqda…' : submitLabel || 'Yuborish'}</button>
        {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Bekor qilish</button>}
      </div>
    </form>
  );
}

/* «Konsultatsiyaga yozilish» — biznes egasi ma'lumotlarini qoldiradi, mutaxassis bog'lanadi */
export default function ConsultPage() {
  const [sent, setSent] = useState(null);
  return (
    <section className="screen"><div className="wrap" style={{ maxWidth: 760 }}>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Konsultatsiyaga yozilish</h1>
      <p className="mu" style={{ marginBottom: 18 }}>
        Tizim Markaz mutaxassisi diagnostika natijalaringizni siz bilan birga ko‘rib chiqadi: qaysi muammo birinchi navbatda yechilishi kerakligi va 30/60/90 kunlik rejani qanday amalga oshirishni tushuntiradi.
        Ma’lumotlaringizni qoldiring — siz bilan bog‘lanamiz.
      </p>
      {sent
        ? <div className="card pad empty"><span className="em">✅</span><h3>So‘rovingiz qabul qilindi</h3>
            <p style={{ marginTop: 8 }}>Mutaxassis tez orada <b>{fmtPhone(sent.phone)}</b> raqamiga qo‘ng‘iroq qiladi.</p>
            <p style={{ marginTop: 12 }}><Link to="../reja">30/60/90 kunlik rejaga qaytish →</Link></p></div>
        : <ContactForm kind="consult" submitLabel="Konsultatsiyaga yozilish" onDone={setSent} />}
    </div></section>
  );
}
