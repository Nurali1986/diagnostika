import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useDiag } from './DiagLayout.jsx';
import { useAuth } from '../auth.jsx';
import { TIERS, tierOf } from '../lib/tiers.js';
import { getQuestions } from '../lib/model.js';
import { ContactForm } from './ConsultPage.jsx';

/* Diagnostika tariflari: joriy tarif, yuqori tarifga so'rov (ega), tarifni yoqish (rahbar/admin) */
export default function TarifPage() {
  const { id } = useParams();
  const { diag, access } = useDiag();
  const { isFull } = useAuth();
  const [cur, setCur] = useState(diag.tier ?? null);
  const [req, setReq] = useState(diag.tier_request || null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [asking, setAsking] = useState(null); // tanlangan tarif — aloqa formasi ochiq
  const idx = TIERS.findIndex(t => t.key === cur);
  const total = k => getQuestions(k, (diag[k] || {}).ind).length;

  const ask = t => { setErr(''); setMsg(''); setAsking(t); setTimeout(() => document.querySelector('.tf-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); };
  const asked = r => { const t = asking; setAsking(null); setReq({ tier: r.tier, at: r.created_at }); setMsg(`So‘rov yuborildi. Tizim Markaz mutaxassisi siz bilan bog‘lanib, «${t.name}» tarifini yoqib beradi.`); };
  const set = async key => {
    setErr(''); setMsg('');
    try { await api.setTier(id, key); setCur(key); setReq(null); setMsg('✓ Tarif o‘zgartirildi. Sahifani yangilang — savollar soni yangi tarifga moslashadi.'); }
    catch (e) { setErr(e.message); }
  };

  return (
    <section className="screen"><div className="wrap">
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Diagnostika tariflari</h1>
      <p className="mu" style={{ marginBottom: 16 }}>Tarif qancha yuqori bo‘lsa, shuncha ko‘p mezon tekshiriladi va muammolar aniqroq topiladi. Tarif oshirilganda avvalgi javoblaringiz saqlanib qoladi.</p>
      {err && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{err}</div>}
      {msg && <div className="note" style={{ borderColor: 'var(--green)', background: '#E9F9EF', color: '#14532d' }}>{msg}</div>}
      {req && !msg && <div className="note">So‘rov yuborilgan: «{tierOf(req.tier)?.name}» tarifi. Mutaxassis tez orada bog‘lanadi.</div>}
      {cur === null && <div className="note">Bu biznes konsalting jamoasi tomonidan to‘liq diagnostika qilinmoqda — barcha savollar ochiq.</div>}

      <div className="tf-grid">
        {TIERS.map((t, i) => {
          const on = t.key === cur, lower = cur !== null && i < idx;
          const n = k => (Number.isFinite(t[k]) ? t[k] : total(k));
          return (
            <div className={'tf-card' + (on ? ' on' : '')} key={t.key}>
              {on && <span className="tf-cur">Joriy tarif</span>}
              <h3>{t.name}</h3>
              <div className="tf-price">{t.price}</div>
              <p className="mu">{t.note}</p>
              <ul>
                <li><b>{n('cjm')}</b> ta CJM savoli (mijoz yo‘li)</li>
                <li><b>{n('ejm')}</b> ta EJM savoli (xodim yo‘li)</li>
                <li>Dashboard, bottleneck, muammolar va 30/60/90 reja</li>
                <li>Barcha instrumentlar: SSP, tannarx, moliyaviy model, kontent reja…</li>
                {t.consult && <li><b>Mutaxassis bilan jonli konsultatsiya</b></li>}
              </ul>
              {isFull
                ? <button className={'btn' + (on ? ' ghost' : '')} disabled={on} onClick={() => set(t.key)}>{on ? 'Yoqilgan' : 'Shu tarifni yoqish'}</button>
                : on ? <button className="btn ghost" disabled>Faol</button>
                  : lower || t.key === 'free' ? null
                    : access.edit && <button className={'btn' + (asking?.key === t.key ? ' ghost' : '')} onClick={() => ask(t)}>{t.consult ? 'Konsultatsiya so‘rash' : 'Tarifni olish'}</button>}
            </div>
          );
        })}
      </div>
      {asking && <div className="tf-form"><ContactForm kind="tier" tier={asking.key} title={`«${asking.name}» tarifiga so‘rov — ma’lumotlaringizni qoldiring`}
        submitLabel={asking.consult ? 'Konsultatsiya so‘rash' : 'So‘rov yuborish'} onDone={asked} onCancel={() => setAsking(null)} /></div>}
      {isFull && <p className="mu" style={{ fontSize: 12.5, marginTop: 12 }}>Siz rahbar/admin sifatida tarifni to‘g‘ridan-to‘g‘ri yoqasiz (to‘lov qabul qilingach). <button className="fh-link" style={{ color: 'var(--blue)' }} onClick={() => set(null)}>Tarifsiz (konsalting, barcha savollar)</button></p>}
      {!isFull && <p className="mu" style={{ fontSize: 12.5, marginTop: 12 }}>Hozircha to‘lov mutaxassis orqali amalga oshiriladi: so‘rov yuborganingizdan keyin siz bilan bog‘lanishadi.</p>}
    </div></section>
  );
}
