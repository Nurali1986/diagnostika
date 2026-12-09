import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { INDUSTRIES, sharedInd, indFor, setupPatch, hasProfile } from '../lib/setup.js';
import { getQuestions } from '../lib/model.js';
import { tierQuestions } from '../lib/tiers.js';
import { Steps } from './FunnelSetupPage.jsx';

// Hozircha faqat shu yo'nalishlar ochiq; qolganlari «tez orada»
export const ENABLED_INDUSTRIES = ['oquv'];

// Yo'nalish — CJM va EJM uchun umumiy (2-qadam). Universal bloklar har qanday biznes uchun bir xil,
// tanlangan sohaga qarab qo'shimcha savollar moduli qo'shiladi.
export default function IndustryPage() {
  const { diag, update } = useDiag();
  const nav = useNavigate();
  // Yo'nalish hali tanlanmagan yangi biznes — ochiq yo'nalish (o'quv markazi) avtomatik tanlanadi
  const chosen = (diag.cjm || {}).ind || (diag.ejm || {}).ind;
  const ind = chosen ? sharedInd(diag) : ENABLED_INDUSTRIES[0];
  const pick = k => { if (ENABLED_INDUSTRIES.includes(k)) update(setupPatch(diag, { ind: k }), { immediate: true }); };

  const nC = tierQuestions('cjm', indFor('cjm', ind), diag.tier).length;
  const nE = tierQuestions('ejm', indFor('ejm', ind), diag.tier).length;
  const nAll = getQuestions('cjm', indFor('cjm', ind)).length;
  const nC0 = getQuestions('cjm', 'universal').filter(q => q.block.id !== 'IND').length;
  const cur = INDUSTRIES.find(i => i.k === ind);

  const start = () => {
    if (!hasProfile(diag)) { nav('../profil'); return; }
    update(setupPatch(diag, { ind }), { immediate: true });
    nav('../cjm');
  };

  return (
    <section className="screen"><div className="wrap">
      <Steps at={1} nav={nav} />
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Yo‘nalishni tanlang</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
        Tanlangan sohaga qarab diagnostikaga shu sohaga xos savollar moduli qo‘shiladi. Hozircha o‘quv markazlari uchun ochiq, boshqa yo‘nalishlar tez orada qo‘shiladi.
      </p>
      <div className="inds">
        {INDUSTRIES.map(i => (
          <div key={i.k} className={'ind' + (ind === i.k ? ' on' : '') + (ENABLED_INDUSTRIES.includes(i.k) ? '' : ' soon')} onClick={() => pick(i.k)} title={ENABLED_INDUSTRIES.includes(i.k) ? '' : 'Tez orada'}>
            {!ENABLED_INDUSTRIES.includes(i.k) && <span className="ind-soon">tez orada</span>}
            <span className="em">{i.em}</span><b>{i.n}</b><small>{i.d}</small>
          </div>
        ))}
      </div>
      <div className="card pad" style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <b>Diagnostikada {nC + nE} ta mezon tekshiriladi</b>
          <div style={{ color: 'var(--muted)', fontSize: 13.5 }}>
            CJM: {nC} ta{nC === nAll && nC > nC0 ? ` (${nC0} universal + ${nC - nC0} ta ${(cur?.n || '').toLowerCase()} moduli)` : ''} · EJM: {nE} ta{nC < nAll ? ' — tarifingizdagi eng muhim savollar' : ''}
          </div>
        </div>
        <button className="btn" onClick={start}>Diagnostikani boshlash →</button>
      </div>
    </div></section>
  );
}
