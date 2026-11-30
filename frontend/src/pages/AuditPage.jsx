import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEngine } from '../engine/legacyEngine.js';
import { DATA } from '../lib/model.js';
import { useDiag } from './DiagLayout.jsx';
import { sharedProfile, sharedInd, indFor } from '../lib/setup.js';
import { watchIcons } from '../lib/icons.js';

const snap = S => ({ v: 1, profile: S.profile, ind: S.ind, ans: S.ans, services: S.services, discount: S.discount, screen: S.screen, curBlock: S.curBlock });

// CJM / EJM audit sahifasi (profil va yo'nalish — umumiy «Profil» / «Yo'nalish» sahifalarida): audit → dashboard → muammolar → 30/60/90 → tijorat taklifi.
// Ekranlarni eski instrumentdan olingan umumiy mexanizm (legacyEngine) chizadi, holat bazaga saqlanadi.
export default function AuditPage({ kind }) {
  const { diag, update, access } = useDiag();
  const allowed = access.blocks ? access.blocks[kind] || [] : null; // null — barcha bloklar
  const fileRef = useRef(null);
  const nav = useNavigate();
  const navRef = useRef(nav);
  navRef.current = nav;
  const diagRef = useRef(diag);
  diagRef.current = diag;

  useEffect(() => {
    const d = diagRef.current;
    const own = d[kind] || {};
    // Profil va yo'nalish CJM va EJM uchun umumiy
    const initial = JSON.parse(JSON.stringify({ ...own, profile: sharedProfile(d), ind: indFor(kind, sharedInd(d)) }));

    let timer = null, last = null, savedJson = '';
    const push = () => {
      timer = null;
      if (!last) return;
      const json = JSON.stringify(snap(last));
      if (json === savedJson) return;
      savedJson = json;
      update({ [kind]: JSON.parse(json) });
    };
    // Cheklangan xodim uchun savollar to'plamidan faqat ruxsat etilgan bloklar qoldiriladi (ID'lar o'zgarmaydi)
    let data = DATA[kind];
    if (allowed) {
      const core = (data.CORE_BY_IND[initial.ind] || data.CORE_BY_IND.universal).filter(b => allowed.includes(b.id));
      data = { ...data, CORE_BY_IND: { ...data.CORE_BY_IND, [initial.ind]: core, universal: core }, MODULES: allowed.includes('IND') ? data.MODULES : {} };
      if (!core.some(b => b.id === initial.curBlock)) initial.curBlock = core[0]?.id || (allowed.includes('IND') ? 'IND' : initial.curBlock);
    }
    const engine = createEngine({
      data, kind, initial, embedded: true,
      // Muammolar, 30/60/90 va Tijorat taklifi — CJM+EJM uchun umumiy sahifalar
      onExternal: k => navRef.current(`../${{ problems: 'muammolar', roadmap: 'reja', proposal: 'taklif' }[k]}`),
      onChange: S => { last = S; if (!timer) timer = setTimeout(push, 500); },
    });
    // Mexanizm chizgan HTML ichidagi emojilar ikonkaga almashtiriladi
    const stopIcons = watchIcons(document.getElementById('main'), document.getElementById('nav'), document.getElementById('printarea'));
    savedJson = JSON.stringify(snap(engine.S));
    if (!own.profile || own.ind !== initial.ind) savedJson = ''; // yangi diagnostika: boshlang'ich profilni ham saqlaymiz

    return () => {
      if (timer) clearTimeout(timer);
      last = engine.S; push();
      stopIcons();
      engine.destroy();
    };
  }, [kind, update, JSON.stringify(allowed)]); // eslint-disable-line react-hooks/exhaustive-deps

  if (allowed && !allowed.length) return (
    <section className="screen"><div className="wrap"><div className="card pad empty"><span className="em">🧩</span>
      <h3>Sizga bu diagnostikadan blok biriktirilmagan</h3><p style={{ marginTop: 8 }}>Bloklarni Project manager «Jamoa» sahifasida biriktiradi.</p></div></div></section>
  );
  return (
    <>
      <div className="subbar no-print">
        <div className="wrap hd2">
          <span className="kind-tag">{kind === 'cjm' ? 'CJM · mijoz yo‘li' : 'EJM · xodim yo‘li'}</span>
          <nav className="nav" id="nav" />
          <div className="hd-actions">
            <button className="btn sm" onClick={() => window.printScreen()}>🖨 Chop etish / PDF</button>
            <button className="btn ghost sm" onClick={() => window.saveFile()} title="JSON faylga eksport">Eksport</button>
            {!allowed && access.edit && <button className="btn ghost sm" onClick={() => fileRef.current.click()} title="Eski instrumentdan saqlangan JSON faylni yuklash">Import</button>}
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={e => window.loadFile(e)} />
          </div>
        </div>
      </div>
      <main id="main" />
      <div id="printarea" />
    </>
  );
}
