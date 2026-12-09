import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import AuditPage from './AuditPage.jsx';
import { ANSWERS, scoreOf } from '../lib/model.js';
import { questionsFor, tierOf, isLimited, TIERS } from '../lib/tiers.js';

const LABEL = { 'HA': 'Ha', 'QISMAN': 'Qisman', "YO'Q": 'Yo‘q', 'BILMAYMAN': 'Bilmayman', 'N/A': 'Tegishli emas' };
const pctTxt = p => String(Math.round(p * 10) / 10).replace('.', ',') + '%';

/* Tarifi cheklangan biznes (Ekspress / Standart) — tarifdagi savollar ro'yxati.
   To'liq tarif va konsalting jamoasining biznesi — eski to'liq audit sahifasi. */
export default function AuditSwitch({ kind }) {
  const { diag, access } = useDiag();
  const full = !isLimited(diag.tier) || access.blocks;
  return (
    <>
      {full ? <AuditPage kind={kind} key={kind} /> : <ExpressAudit kind={kind} key={kind} />}
      <SolutionBar kind={kind} />
    </>
  );
}

// Diagnostika oxirida — «Yechim»: 30/60/90 kunlik rejaga o'tish
function SolutionBar({ kind }) {
  return (
    <section className="screen no-print" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="card pad ex-sol">
        <div>
          <b>💡 Yechim</b>
          <div className="mu" style={{ fontSize: 13.5, marginTop: 2 }}>Javoblaringiz asosida aniqlangan muammolarni bartaraf etish uchun 30 / 60 / 90 kunlik reja tuzilgan.{kind === 'cjm' ? ' EJM diagnostikasini ham to‘ldirsangiz, reja to‘liqroq bo‘ladi.' : ''}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {kind === 'cjm' && <Link className="btn ghost" to="../ejm">EJM diagnostikasi →</Link>}
          <Link className="btn" to="../reja">Yechim — 30/60/90 kunlik reja →</Link>
        </div>
      </div>
    </div></section>
  );
}

function ExpressAudit({ kind }) {
  const { diag, update, access } = useDiag();
  const st = diag[kind] || {}, ans = st.ans || {};
  const qs = useMemo(() => questionsFor(diag, kind), [diag.tier, st.ind]); // eslint-disable-line react-hooks/exhaustive-deps
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const t = tierOf(diag.tier), next = TIERS[TIERS.findIndex(x => x.key === diag.tier) + 1];
  const done = qs.filter(q => ans[q.id]?.v).length, sc = scoreOf(qs, ans);
  const ro = !access.edit;

  const setAns = (q, v) => {
    const cur = ans[q.id] || {};
    const nextAns = { ...ans };
    if (cur.v === v) delete nextAns[q.id]; else nextAns[q.id] = { ...cur, v };
    update({ [kind]: { ...st, ans: nextAns } });
  };

  // Blok → kichik blok bo'yicha guruhlash (tartib asl savollar ro'yxatidagidek)
  const groups = [];
  qs.forEach(q => {
    if (onlyEmpty && ans[q.id]?.v) return;
    let g = groups.find(x => x.block.id === q.block.id);
    if (!g) groups.push(g = { block: q.block, items: [] });
    g.items.push(q);
  });

  return (
    <section className="screen"><div className="wrap">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 style={{ fontSize: 28, marginBottom: 4 }}>{kind === 'cjm' ? 'CJM — mijoz yo‘li' : 'EJM — xodim yo‘li'} diagnostikasi</h1>
          <p className="mu">Tarif: <b style={{ color: 'var(--ink)' }}>{t.name}</b> · {qs.length} ta eng muhim savol. Har bir savolga biznesingizdagi haqiqiy holat bo‘yicha javob bering.</p>
        </div>
        <label className="chk no-print"><input type="checkbox" checked={onlyEmpty} onChange={e => setOnlyEmpty(e.target.checked)} /> Faqat javobsizlar</label>
      </div>

      <div className="card pad ex-head">
        <div className="ex-prog"><i style={{ width: (qs.length ? done / qs.length * 100 : 0) + '%' }} /></div>
        <div className="ex-nums">
          <span>Javob berildi: <b>{done} / {qs.length}</b></span>
          <span>Joriy natija: <b>{sc.answered ? pctTxt(sc.pct) : '—'}</b></span>
          {done === qs.length && qs.length > 0 && <Link className="btn sm" to="..">Natijani ko‘rish →</Link>}
        </div>
      </div>

      {groups.length === 0 && <div className="card pad empty"><span className="em">✅</span><h3>Barcha savollarga javob berildi</h3><p style={{ marginTop: 8 }}><Link to="..">Dashboardda natijani ko‘ring</Link> yoki <Link to="../muammolar">aniqlangan muammolarni</Link> o‘rganing.</p></div>}
      {groups.map(g => (
        <div className="card pad ex-block" key={g.block.id}>
          <h3>{g.block.em} {g.block.name}</h3>
          {g.items.map((q, i) => {
            const v = ans[q.id]?.v;
            return (
              <div className="ex-q" key={q.id}>
                <div className="ex-t"><b>{q.text}</b>{q.why && <small>{q.why}</small>}<span className="mu ex-sub">{q.sub.s}</span></div>
                <div className="ex-a">
                  {ANSWERS.map(a => (
                    <button key={a} disabled={ro} className={'ex-b' + (v === a ? ' on ' + (a === 'HA' ? 'ok' : a === 'QISMAN' ? 'mid' : a === "YO'Q" ? 'no' : 'na') : '')} onClick={() => setAns(q, a)}>{LABEL[a]}</button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {next && (
        <div className="card pad ex-up">
          <div><b>Chuqurroq tahlil kerakmi?</b> «{next.name}» tarifida {Number.isFinite(next[kind]) ? `${next[kind]} ta` : 'barcha'} {kind.toUpperCase()} savoli bor — muammolar aniqroq topiladi. Hozirgi javoblaringiz saqlanib qoladi.</div>
          <Link className="btn" to="../tarif">Tariflarni ko‘rish</Link>
        </div>
      )}
    </div></section>
  );
}
