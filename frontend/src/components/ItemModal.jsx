import React, { useEffect, useMemo } from 'react';
import { ANSWERS, STAGES, scoreOf, fmtNum, fmtAdd, deltaPct, pcolor } from '../lib/model.js';
import { Delta, Plus } from './Funnel.jsx';

const wLabel = w => (w >= 5 ? 'KRITIK' : w >= 4 ? 'MUHIM' : w >= 3 ? 'O‘RTA' : 'PAST');
const wCls = w => (w >= 5 ? 'w5' : w >= 4 ? 'w4' : '');
const vLabel = v => (v === 'N/A' ? 'QO‘LLANILMAYDI' : v || 'JAVOB YO‘Q');

/* Dashboard elementi ustiga bosilganda ochiladigan oyna:
   shu elementga tegishli barcha mezonlar va ularni o'zgartirganda voronkaning jonli o'zgarishi. */
export default function ItemModal({ modal, questions, base, eff, onSet, onResetGroup, onClose, labels, factVals, nowVals, whatIf, stages }) {
  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);

  const groups = useMemo(() => {
    const m = new Map();
    questions.forEach(q => { if (!m.has(q.subKey)) m.set(q.subKey, { key: q.subKey, title: q.sub.s, qs: [] }); m.get(q.subKey).qs.push(q); });
    return [...m.values()];
  }, [questions]);

  const sBase = scoreOf(questions, base), sNow = scoreOf(questions, eff);
  const changed = questions.filter(q => (base[q.id]?.v || '') !== (eff[q.id]?.v || '')).length;
  const effects = useMemo(() => {
    const m = {};
    questions.forEach(q => { m[q.id] = whatIf(q); });
    return m;
  }, [questions, whatIf]);

  return (
    <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mo-box" role="dialog" aria-modal="true">
        <div className="mo-head">
          <span className="mo-icon">{modal.icon}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3>{modal.title}</h3>
            <div className="mo-sub">
              {modal.kind === 'cjm' ? 'CJM' : 'EJM'} · {questions.length} ta mezon · {sNow.answered} tasiga javob berilgan
              {changed > 0 && <b> · {changed} ta o‘zgartirildi</b>}
            </div>
          </div>
          <div className="mo-score">
            {sBase.pct !== sNow.pct && <span className="mo-score-old">{String(sBase.pct).replace('.', ',')}%</span>}
            <span style={{ color: pcolor(sNow.pct) }}>{String(sNow.pct).replace('.', ',')}%</span>
          </div>
          <button className="mo-x" onClick={onClose} aria-label="Yopish">×</button>
        </div>

        <div className="mo-strip">
          {(stages || STAGES).map(s => {
            const n = nowVals[s.key] || 0, f = factVals[s.key] || 0;
            const p = deltaPct(n, f);
            const cls = Math.abs(p) < 0.005 ? '' : p > 0 ? 'up' : 'down';
            return (
              <div key={s.key} className={'ms ' + cls}>
                <div className="ms-l">{s.icon} {labels[s.key]}</div>
                <div className="ms-v">{fmtNum(f)} <Plus d={n - f} /></div>
                <div className="ms-d">{cls ? <Delta now={n} base={f} /> : <span className="ms-base">o‘zgarishsiz</span>}</div>
              </div>
            );
          })}
        </div>

        <div className="mo-body">
          {groups.map(g => (
            <div key={g.key} className="mo-group">
              {groups.length > 1 && <h4>{g.title}</h4>}
              {g.qs.map(q => {
                const cur = eff[q.id]?.v || '';
                const orig = base[q.id]?.v || '';
                const isChanged = cur !== orig;
                const fx = effects[q.id];
                return (
                  <div key={q.id} className={`mq ${q.w >= 5 ? 'crit' : ''} ${isChanged ? 'changed' : ''} ${q.id === modal.highlight ? 'hl' : ''}`}>
                    <div className="q-top">
                      <div className="q-txt"><p>{q.text}</p>{q.why && <div className="q-why">Nima uchun: {q.why}</div>}</div>
                      <span className={'w-badge ' + wCls(q.w)}>{wLabel(q.w)}</span>
                    </div>
                    <div className="opts">
                      {ANSWERS.map(v => (
                        <button key={v} className={'opt ' + (cur === v ? 'on' : '')} data-v={v} onClick={() => onSet(q.id, v)}>{vLabel(v)}</button>
                      ))}
                    </div>
                    {(isChanged || fx) && (
                      <div className="mq-meta">
                        {isChanged && (
                          <span className="mq-orig">Diagnostikada: <b>{vLabel(orig)}</b>
                            <button onClick={() => onSet(q.id, orig || null)}>↺ qaytarish</button></span>
                        )}
                        {fx && <span className="mq-fx">«HA» bo‘lsa: {fx.label} <b>{fmtAdd(fx.stageAdd)}</b> · jami sotuv <b>{fmtAdd(fx.salesAdd)}</b></span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mo-foot">
          <span className="mo-hint">O‘zgarishlar simulyatsiya sifatida saqlanadi — asl diagnostika javoblari o‘zgarmaydi.</span>
          {changed > 0 && <button className="btn ghost sm" onClick={() => onResetGroup(questions)}>↺ Shu oynadagilarni tiklash</button>}
          <button className="btn sm" onClick={onClose}>Tayyor</button>
        </div>
      </div>
    </div>
  );
}
