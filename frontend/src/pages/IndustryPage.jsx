import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { INDUSTRIES, sharedInd, indFor, setupPatch, hasProfile } from '../lib/setup.js';
import { getQuestions } from '../lib/model.js';

// Yo'nalish — CJM va EJM uchun umumiy (2-qadam). Universal bloklar har qanday biznes uchun bir xil,
// tanlangan sohaga qarab qo'shimcha savollar moduli qo'shiladi.
export default function IndustryPage() {
  const { diag, update } = useDiag();
  const nav = useNavigate();
  const ind = sharedInd(diag);
  const pick = k => update(setupPatch(diag, { ind: k }), { immediate: true });

  const nC = getQuestions('cjm', indFor('cjm', ind)).length;
  const nE = getQuestions('ejm', indFor('ejm', ind)).length;
  const nC0 = getQuestions('cjm', 'universal').filter(q => q.block.id !== 'IND').length;
  const cur = INDUSTRIES.find(i => i.k === ind);

  const start = () => {
    if (!hasProfile(diag)) { nav('../profil'); return; }
    update(setupPatch(diag, { ind }), { immediate: true });
    nav('../cjm');
  };

  return (
    <section className="screen"><div className="wrap">
      <div className="steps-hd"><span className="done" onClick={() => nav('../profil')}>1. Kompaniya profili ✓</span><span className="on">2. Yo‘nalish</span><span>3. CJM va EJM diagnostika</span></div>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Yo‘nalishni tanlang</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
        Platforma har qanday biznesga mos: universal bloklar barcha kompaniyalar uchun bir xil qoladi.
        Tanlangan sohaga qarab qo‘shimcha savollar moduli qo‘shiladi. Sohangiz ro‘yxatda bo‘lmasa — «Universal»ni tanlang.
      </p>
      <div className="inds">
        {INDUSTRIES.map(i => (
          <div key={i.k} className={'ind' + (ind === i.k ? ' on' : '')} onClick={() => pick(i.k)}>
            <span className="em">{i.em}</span><b>{i.n}</b><small>{i.d}</small>
          </div>
        ))}
      </div>
      <div className="card pad" style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <b>Auditda {nC + nE} ta mezon tekshiriladi</b>
          <div style={{ color: 'var(--muted)', fontSize: 13.5 }}>
            CJM: {nC} ta{nC > nC0 ? ` (${nC0} universal + ${nC - nC0} ta ${(cur?.n || '').toLowerCase()} moduli)` : ''} · EJM: {nE} ta
          </div>
        </div>
        <button className="btn" onClick={start}>Auditni boshlash →</button>
      </div>
    </div></section>
  );
}
