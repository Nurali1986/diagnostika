import React, { useMemo, useState } from 'react';
import { LEVELS, STATUS_TXT, DEFAULT_MONTHS, targetReport, fmtMoney, totalSales } from '../lib/funnel.js';
import { fmtNum } from '../lib/model.js';

const fmtP = p => (p == null ? '' : String(Math.round(p * 100) / 100));
const parse = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };
const x = f => '×' + String(Math.round(f * 10) / 10).replace('.', ',');

/* Talab etiladigan reklama byudjeti tavsiyasi (Maqsad oynasi va Dashboard uchun umumiy matn) */
export function BudgetAdvice({ b, cfg }) {
  const m = (v, both) => fmtMoney(v, cfg, both);
  if (!b.known) {
    return <>📣 <b>Reklama byudjeti tavsiyasi</b> uchun «✏️ Voronka raqamlari» oynasida hozirgi reklama byudjetini kiriting.
      {' '}Kerakli qamrov: <b>{fmtNum(b.needReach)}</b> (hozir {fmtNum(b.curReach)}{b.curReach > 0 && !b.enough ? `, ${x(b.needReach / b.curReach)}` : ''}).</>;
  }
  if (b.enough) {
    return <>📣 <b>Tavsiya etiladigan reklama byudjeti: {m(b.monthly)} / oy</b> (kuniga ≈ {m(b.daily, false)}) — hozirgi byudjet yetarli, oshirish shart emas.
      {' '}{b.months} oyga jami <b>{m(b.total)}</b>. Hozirgi qamrov ({fmtNum(b.curReach)}) maqsad uchun kerakli qamrovdan ({fmtNum(b.needReach)}) ko‘p —
      mablag‘ni qamrovga emas, konversiyani tuzatishga yo‘naltiring.</>;
  }
  return <>📣 <b>Tavsiya etiladigan reklama byudjeti: {m(b.monthly)} / oy</b> (kuniga ≈ {m(b.daily, false)}; hozir {m(b.current, false)} / oy, {x(b.factor)}).
    {' '}{b.months} oyga jami <b>{m(b.total)}</b>. Kerakli qamrov: {fmtNum(b.needReach)} (hozir {fmtNum(b.curReach)}).</>;
}

/* «🎯 Maqsad»: «Taklif etilayotgan tizim» voronkasini kiritish.
   Avto rejim — faqat maqsad shartnoma soni kiritiladi; qo'lda — istalgan son yoki foiz yoziladi (qulflanadi). */
export default function TargetModal({ cfg, bench, initial, onSave, onClose }) {
  const [t, setT] = useState(() => ({
    goal: initial.goal, goalType: initial.goalType === 'total' ? 'total' : 'monthly', level: initial.level || 'yaxshi', months: initial.months || DEFAULT_MONTHS,
    locks: { ...(initial.locks || {}) }, rates: { ...(initial.rates || {}) },
  }));
  const rep = useMemo(() => targetReport(cfg, bench, t), [cfg, bench, t]);

  const setLock = (k, v) => setT(p => { const locks = { ...p.locks }; const n = parse(v); if (n == null) delete locks[k]; else locks[k] = Math.round(n); return { ...p, locks }; });
  const setRate = (k, v) => setT(p => { const rates = { ...p.rates }; const n = parse(v); if (n == null) delete rates[k]; else rates[k] = n; return { ...p, rates }; });
  const auto = k => setT(p => { const locks = { ...p.locks }, rates = { ...p.rates }; delete locks[k]; delete rates[k]; return { ...p, locks, rates }; });
  const manualCount = Object.keys(t.locks).length + Object.keys(t.rates).length;
  const step = Math.round(rep.stepPerMonth * 10) / 10;

  return (
    <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mo-box" role="dialog" aria-modal="true">
        <div className="mo-head">
          <span className="mo-icon">🎯</span>
          <div style={{ flex: 1 }}><h3>Maqsad — taklif etilayotgan tizim</h3>
            <div className="mo-sub">Maqsad sonini va erishish davrini kiriting — voronka pastdan yuqoriga hisoblanadi. Istalgan son yoki foizni qo‘lda yozsangiz, u qulflanadi.</div></div>
          <button className="mo-x" onClick={onClose} aria-label="Yopish">×</button>
        </div>

        <div className="mo-body">
          <div className="tg-top">
            <div className="tg-goal">
              <div className="tg-seg tg-gt">
                <button type="button" className={t.goalType === 'monthly' ? 'on' : ''} onClick={() => setT({ ...t, goalType: 'monthly' })} title="Har oyda shuncha sotuv (savdo, xizmat)">Oyiga sotuv</button>
                <button type="button" className={t.goalType === 'total' ? 'on' : ''} onClick={() => setT({ ...t, goalType: 'total' })} title="Butun davr uchun jami (masalan maktabdagi joylar soni)">Umumiy sotuv</button>
              </div>
              <input type="number" min="0" step="1" value={t.goal} autoFocus
                onChange={e => setT({ ...t, goal: parse(e.target.value) == null ? '' : Math.round(parse(e.target.value)) })} />
              <small className="tg-gh">{t.goalType === 'total'
                ? <>{rep.months} oyda jami → oyiga ≈ <b>{fmtNum(rep.total)}</b> ta</>
                : <>oyiga · {rep.months} oyda jami ≈ <b>{fmtNum(rep.periodTotal)}</b> ta</>}</small>
              {Number(t.goal) > 0 && totalSales(cfg.vals) > 0 && rep.total <= totalSales(cfg.vals) && <small className="tg-gh" style={{ color: '#9A3412', fontWeight: 700 }}>
                ⚠️ Bu oyiga {fmtNum(rep.total)} ta — hozirgidan ({fmtNum(totalSales(cfg.vals))} ta) kam.{t.goalType === 'total' ? ' «Oyiga sotuv»ni tanlang.' : ''}</small>}
            </div>
            <label className="tg-goal tg-months">Erishish davri, oy
              <input type="number" min="1" max="60" step="1" value={t.months}
                onChange={e => setT({ ...t, months: parse(e.target.value) == null ? '' : Math.round(parse(e.target.value)) })} />
            </label>
            <div className="tg-level">Daraja
              <div className="tg-seg">
                {LEVELS.map(l => <button key={l.key} type="button" className={t.level === l.key ? 'on' : ''} onClick={() => setT({ ...t, level: l.key })}>{l.label}</button>)}
              </div>
            </div>
            <div className="tg-prof">
              <span>Mijozlar: <b>{cfg.students ? fmtNum(cfg.students) : '—'}</b></span>
              <span>Oylik to‘lov: <b>{cfg.price ? fmtNum(cfg.price) + ' so‘m' : '—'}</b></span>
              <span>Reklama byudjeti: <b>{cfg.adBudget ? fmtMoney(cfg.adBudget, cfg, false) + ' / oy' : '—'}</b></span>
              <small>«✏️ Voronka raqamlari» oynasida o‘zgartiriladi</small>
            </div>
          </div>

          <div className="tg-table">
            <div className="tg-row tg-h"><span>Bosqich</span><span>Hozir</span><span>Maqsad (son)</span><span>O‘tish foizi</span><span>Holat</span><span /></div>
            {rep.rows.map(r => {
              const st = r.rateStatus && STATUS_TXT[r.rateStatus];
              const noRate = r.key === (cfg.chain || [])[0] || r.key === 'qayta'; // zanjirning eng yuqori bosqichi va qayta sotuvda o'tish foizi yo'q
              return (
                <div key={r.key} className={`tg-row g-${r.stage.group}`}>
                  <span className="tg-name">{r.stage.icon} {r.label}</span>
                  <span className="tg-cur">{fmtNum(r.cur)}</span>
                  <span><input type="number" min="0" step="1" className={r.locked ? 'locked' : ''} value={r.need}
                    onChange={e => setLock(r.key, e.target.value)} title="Sonni yozsangiz qulflanadi" /></span>
                  <span>{noRate ? <i className="tg-na">—</i> : (
                    <span className="tg-pct"><input type="number" min="0" max="100" step="0.1" className={r.rateManual ? 'locked' : ''}
                      value={r.rateManual ? t.rates[r.key] : fmtP(r.ratePct)} disabled={r.rateDerived}
                      onChange={e => setRate(r.key, e.target.value)}
                      title={r.rateDerived ? 'Foiz qulflangan sondan hisoblangan' : r.key === 'tavsiya' ? 'Mavjud mijozlar soniga nisbatan' : 'Oldingi bosqichdan o‘tish foizi'} />%</span>
                  )}</span>
                  <span className="tg-st">
                    {r.sufficient
                      ? <span className="tg-ok" title="Bu bosqichni oshirish shart emas — pastki bosqichni tuzating">✓ Yetarli{r.reserve > 0 ? ` (+${fmtNum(r.reserve)} zaxira)` : ''}</span>
                      : st ? <span className={'tg-' + r.rateStatus}>{st.icon} {st.text}</span>
                        : r.need > r.cur ? <span className="tg-warn">↑ oshirish kerak</span> : null}
                  </span>
                  <span>{(r.locked || r.rateManual) && <button type="button" className="tg-auto" onClick={() => auto(r.key)} title="Qulfni olib, avtomatik qiymatga qaytarish">🔒 ↺ avto</button>}</span>
                </div>
              );
            })}
          </div>

          <div className="tg-sum">
            <div><span>Jami sotuv (maqsad)</span><b>{fmtNum(rep.total)} / oy{rep.goalType === 'total' ? ` · ${fmtNum(rep.periodTotal)} / ${rep.months} oy` : ''}</b>
              <small>hozir {fmtNum(rep.curTotal)} · reklamadan {fmtNum(rep.values.shartnoma)} + qayta sotuv {fmtNum(rep.values.qayta)} + tavsiya {fmtNum(rep.values.tavsiya)}</small></div>
            <div><span>Erishish davri</span><b>{rep.months} oy</b>
              <small>{step > 0 ? `oyiga o‘rtacha +${String(step).replace('.', ',')} ta sotuv qo‘shilishi kerak` : 'maqsad hozirgi darajadan yuqori emas'}</small></div>
            <div><span>Qo‘shimcha oylik tushum</span><b>{rep.extraRevenue != null ? fmtNum(rep.extraRevenue) + ' so‘m' : '—'}</b>
              <small>{rep.extraRevenue != null ? '(maqsad − hozirgi jami) × oylik to‘lov' : 'oylik to‘lov kiritilmagan'}</small></div>
          </div>

          <div className="tg-budget"><BudgetAdvice b={rep.budget} cfg={cfg} /></div>

          {rep.warnings.length > 0 && (
            <ul className="tg-warns">
              {rep.warnings.map((w, i) => <li key={i} className={w.level}>{w.level === 'bad' ? '🔴' : '🟡'} {w.text}</li>)}
            </ul>
          )}
        </div>

        <div className="mo-foot">
          <button type="button" className="btn ghost sm" disabled={!manualCount} onClick={() => setT({ ...t, locks: {}, rates: {} })}>↺ Hammasini avto</button>
          <span className="mo-hint">{manualCount ? `${manualCount} ta qiymat qo‘lda kiritilgan` : 'Avto rejim: barcha qatorlar jadval foizlari bo‘yicha'}</span>
          <button type="button" className="btn ghost sm" onClick={onClose}>Bekor qilish</button>
          <button type="button" className="btn sm" disabled={t.goal === '' && t.locks.shartnoma == null}
            onClick={() => onSave({ goal: t.goal === '' ? 0 : t.goal, goalType: t.goalType, level: t.level, months: rep.months, mode: manualCount ? 'manual' : 'auto', locks: t.locks, rates: t.rates, values: rep.values, confirmed: true })}>Saqlash</button>
        </div>
      </div>
    </div>
  );
}
