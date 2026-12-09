import React, { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { getBlocks, getQuestions, effAns, scoreOf, stageScores, internalScore, deltaPct, driversOf, fmtNum, fmtDelta, fmtAdd } from '../lib/model.js';
import { questionsFor } from '../lib/tiers.js';
import { STAGES, LEVELS, funnelCfg, normBench, simulate, currentRates, defaultTarget, defaultMultiplier, funnelScale, targetReport, totalSales, budgetSaving, fmtMoney, MAX_BUDGET_SAVING } from '../lib/funnel.js';
import { FRONTEND_ITEMS, BACKEND_ITEMS, SCORE_TILES } from '../lib/dashboardConfig.js';
import { StageRow, Total } from '../components/Funnel.jsx';
import ItemModal from '../components/ItemModal.jsx';
import FunnelModal from '../components/FunnelModal.jsx';
import TargetModal from '../components/TargetModal.jsx';

const MAX_BALLS = 16; // eng katta bosqichdagi sharikchalar soni

const subKeyOf = qid =>qid.split('-').slice(0, 2).join('-');

function statusOf(a) {
  if (!a || !a.v) return { cls: 'gray', ch: '?', text: 'Javob yo‘q' };
  if (a.v === 'HA') return { cls: 'green', ch: '✓', text: 'Mavjud' };
  if (a.v === 'QISMAN') return { cls: 'amber', ch: '⚠', text: 'Qisman' };
  if (a.v === 'N/A') return { cls: 'gray', ch: '–', text: 'Qo‘llanilmaydi' };
  return { cls: 'red', ch: '✗', text: 'Mavjud emas' };
}
function statusOfPct(sc) {
  if (!sc.answered) return { cls: 'gray', ch: '?', text: 'Javob yo‘q' };
  const t = String(sc.pct).replace('.', ',') + '%';
  if (sc.pct >= 70) return { cls: 'green', ch: '✓', text: t };
  if (sc.pct >= 40) return { cls: 'amber', ch: '⚠', text: t };
  return { cls: 'red', ch: '✗', text: t };
}
const pctTxt = p => String(p.toFixed(1)).replace('.', ',') + '%';
// O'tish foizi: oldingi bosqichdan (yoki mavjud mijozlardan) necha foizi o'tgani
const rateTxt = r => {
  if (r == null) return '';
  const p = r * 100;
  return (p >= 10 ? p.toFixed(0) : p >= 1 ? p.toFixed(1) : p.toFixed(2)).replace('.', ',') + '%';
};

function StatusItem({ icon, label, st, pct, changed, onClick }) {
  return (
    <button className={'sitem' + (changed ? ' changed' : '')} onClick={onClick}>
      <span className={'sbadge ' + st.cls}>{st.ch}</span>
      <span className="slabel">{icon} {label}{changed && <i className="sdot" title="Simulyatsiyada o‘zgartirilgan" />}</span>
      <span className="sright">
        <span className={'stext ' + st.cls}>{st.text}</span>
        {pct != null && <span className="spct">mezonlar {String(pct).replace('.', ',')}%</span>}
      </span>
    </button>
  );
}

export default function Dashboard() {
  const { diag, update, benchAll, motion, share, fullEdit } = useDiag();
  const [modal, setModal] = useState(null);
  const [editFunnel, setEditFunnel] = useState(false);
  const [editTarget, setEditTarget] = useState(false);
  const [sumMode, setSumModeState] = useState(() => { try { return localStorage.getItem('tgtSumMode') || 'month'; } catch { return 'month'; } });
  const setSumMode = v => { setSumModeState(v); try { localStorage.setItem('tgtSumMode', v); } catch { /* yo'q */ } };

  const cjm = diag.cjm || {}, ejm = diag.ejm || {};
  const sim = diag.sim || {};
  const base = useMemo(() => ({ cjm: cjm.ans || {}, ejm: ejm.ans || {} }), [cjm.ans, ejm.ans]);
  const Q = useMemo(() => ({ cjm: questionsFor(diag, 'cjm'), ejm: questionsFor(diag, 'ejm') }), [cjm.ind, ejm.ind, diag.tier]); // eslint-disable-line react-hooks/exhaustive-deps
  const eff = useMemo(() => ({ cjm: effAns(base.cjm, sim.cjm), ejm: effAns(base.ejm, sim.ejm) }), [base, sim.cjm, sim.ejm]);
  const cfg = useMemo(() => funnelCfg(diag.funnel), [diag.funnel]);
  const bench = useMemo(() => normBench(benchAll[cjm.ind || 'universal'] || benchAll.universal), [benchAll, cjm.ind]);

  /* ---- Ko'rsatkichlar ---- */
  const ovC = scoreOf(Q.cjm, eff.cjm), ovE = scoreOf(Q.ejm, eff.ejm);
  const ovC0 = scoreOf(Q.cjm, base.cjm), ovE0 = scoreOf(Q.ejm, base.ejm);
  const comb = (c, e) => (c.answered && e.answered ? (c.pct + e.pct) / 2 : c.answered ? c.pct : e.answered ? e.pct : null);
  const overall = comb(ovC, ovE), overall0 = comb(ovC0, ovE0);
  const noData = !ovC.answered && !ovE.answered;

  // «Taklif etilayotgan tizim» — «🎯 Maqsad» oynasida kiritilgan maqsaddan teskari voronka.
  // Maqsad kiritilmagan bo'lsa: hozirgi jami × 3–5 (diagnostika bali qancha past bo'lsa, shuncha ko'p).
  const mult = defaultMultiplier((overall0 || 0) / 100);
  const target = useMemo(() => cfg.target || defaultTarget(cfg.vals, mult), [cfg, mult]);
  const T = useMemo(() => targetReport(cfg, bench, target), [cfg, bench, target]);

  // «Hozirgi holat + o'zgarishlar»: mezonlar yaxshilangan sari voronka maqsad sonlariga qarab siljiydi
  const F = useMemo(() => {
    const sBase = stageScores(Q.cjm, base.cjm, Q.ejm, base.ejm);
    const sNow = stageScores(Q.cjm, eff.cjm, Q.ejm, eff.ejm);
    return { sBase, now: simulate(cfg, bench, sBase, sNow, T.values) };
  }, [Q, base, eff, cfg, bench, T]);
  const nowRates = useMemo(() => currentRates(F.now, cfg.students, cfg.chain, cfg.base), [F, cfg]);

  // Ichki tizim (Backend ro'yxati + jamoa) yaxshilanishi hisobiga reklama byudjeti tejalishi
  const saving = useMemo(() => {
    const front = FRONTEND_ITEMS.map(i => subKeyOf(i.qid));
    const keys = [...new Set(BACKEND_ITEMS.map(i => subKeyOf(i.qid)))].filter(k => !front.includes(k));
    const s0 = internalScore(Q.cjm, base.cjm, Q.ejm, base.ejm, keys), s1 = internalScore(Q.cjm, eff.cjm, Q.ejm, eff.ejm, keys);
    return { ...budgetSaving(s0, s1), s0, s1 };
  }, [Q, base, eff]);

  // Simulyatsiyada haqiqatan o'zgargan javoblar
  const changedIds = useMemo(() => {
    const out = { cjm: new Set(), ejm: new Set() };
    ['cjm', 'ejm'].forEach(k => Object.entries(sim[k] || {}).forEach(([id, v]) => { if ((base[k][id]?.v || '') !== v) out[k].add(id); }));
    return out;
  }, [sim, base]);
  const nChanged = changedIds.cjm.size + changedIds.ejm.size;

  const setAnswer = useCallback((kind, id, v) => {
    const cur = { ...((diag.sim || {})[kind] || {}) };
    const orig = ((diag[kind] || {}).ans || {})[id]?.v || '';
    if (!v || v === orig) delete cur[id]; else cur[id] = v;
    update({ sim: { ...(diag.sim || {}), [kind]: cur } });
  }, [diag, update]);

  const resetGroup = useCallback((kind, qs) => {
    const cur = { ...((diag.sim || {})[kind] || {}) };
    qs.forEach(q => delete cur[q.id]);
    update({ sim: { ...(diag.sim || {}), [kind]: cur } });
  }, [diag, update]);

  // Bitta mezon «HA» bo'lsa voronka qanchaga o'zgarishi
  const whatIf = useCallback(q => {
    const d = driversOf(q);
    const cur = eff[q.kind][q.id]?.v;
    if (!d || cur === 'HA' || cur === 'N/A') return null;
    const alt = { ...eff, [q.kind]: { ...eff[q.kind], [q.id]: { v: 'HA' } } };
    const f = simulate(cfg, bench, F.sBase, stageScores(Q.cjm, alt.cjm, Q.ejm, alt.ejm), T.values);
    const st = cfg.stages.find(x => Math.abs(f[x.key] - F.now[x.key]) >= 0.05);
    if (!st) return null;
    return { label: cfg.labels[st.key], stageAdd: f[st.key] - F.now[st.key], salesAdd: totalSales(f) - totalSales(F.now) };
  }, [eff, Q, cfg, bench, F, T]);

  function resetSim() {
    if (window.confirm(`Simulyatsiyadagi ${nChanged} ta o‘zgarish bekor qilinsinmi?`)) update({ sim: {} }, { immediate: true });
  }
  function applySim() {
    if (!window.confirm(`${nChanged} ta o‘zgarish asl diagnostikaga yozilsinmi?\n\nHozirgi voronka raqamlari ham simulyatsiya qiymatlariga yangilanadi. «HA» ga o‘zgargan mezonlar uchun auditda dalil kiritish talab qilinadi.`)) return;
    const patch = { sim: {} };
    ['cjm', 'ejm'].forEach(k => {
      if (!changedIds[k].size) return;
      const ans = { ...base[k] };
      changedIds[k].forEach(id => {
        const old = ans[id] || {}, v = sim[k][id];
        ans[id] = { v, ev: v === 'HA' ? (old.v === 'HA' ? old.ev : 'Tanlanmagan') : (old.v !== 'HA' && old.ev ? old.ev : 'Dalil yo‘q'), note: old.note || '' };
      });
      patch[k] = { ...(diag[k] || {}), ans };
    });
    const vals = {};
    STAGES.forEach(s => { vals[s.key] = Math.round(F.now[s.key]); });
    patch.funnel = { ...(diag.funnel || {}), vals, labels: cfg.labels };
    update(patch, { immediate: true });
  }

  const openItem = it => setModal({ kind: 'cjm', title: it.label, icon: it.icon, subKeys: [subKeyOf(it.qid)], highlight: it.qid });
  const renderItems = items => items.map(it => {
    const sk = subKeyOf(it.qid);
    const qs = Q.cjm.filter(q => q.subKey === sk);
    const sc = scoreOf(qs, eff.cjm);
    return <StatusItem key={it.qid} icon={it.icon} label={it.label} st={statusOf(eff.cjm[it.qid])}
      pct={sc.answered ? sc.pct : null} changed={qs.some(q => changedIds.cjm.has(q.id))} onClick={() => openItem(it)} />;
  });

  // Voronkalar o'lchami jami sotuvga proporsional: katta maqsad — taklif katta; simulyatsiyada hozirgi o'sgani sari kattalashadi
  // Dinamika OFF: ikkala voronka bir xil kattalikda, sharikchalar yo'q
  const scale = motion ? funnelScale(totalSales(F.now), T.total, !!target.confirmed) : { cur: 1, tgt: 1 };
  // «Taklif etilayotgan tizim»: oylik yoki butun erishish davri bo'yicha jami (sonlar × oylar soni). O'tish foizlari o'zgarmaydi.
  // O'quvchilar darajasi bo'yicha maqsad (profildan): «N oyda jami» ma'nosiz — faqat oylik ko'rinish
  const levelGoal = !!target.students;
  const periodK = sumMode === 'period' && T.months > 1 && !levelGoal ? T.months : 1;
  const scaleVals = v => (periodK === 1 ? v : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, (Number(x) || 0) * periodK])));
  const tVals = useMemo(() => scaleVals(T.values), [T, periodK]); // eslint-disable-line react-hooks/exhaustive-deps
  const tBase = useMemo(() => scaleVals(cfg.vals), [cfg, periodK]); // eslint-disable-line react-hooks/exhaustive-deps
  // Sharikchalar soni bosqichdagi songa nisbatan (logarifmik — 90 000 va 40 ham ko'rinadigan bo'lsin), ikkala voronka uchun umumiy shkala
  const maxVal = Math.max(1, ...cfg.stages.map(s => Math.max(F.now[s.key] || 0, tVals[s.key] || 0)));
  const balls = v => (!motion || !(v > 0) ? 0 : Math.max(1, Math.round(MAX_BALLS * Math.log10(v + 1) / Math.log10(maxVal + 1))));

  const ejmBlocks = getBlocks('ejm', ejm.ind);
  const modalQs = modal ? Q[modal.kind].filter(q => (modal.blockId ? q.block.id === modal.blockId : modal.subKeys.includes(q.subKey))) : [];
  const company = (cjm.profile?.name || ejm.profile?.name || diag.name).trim();
  const date = cjm.profile?.date || ejm.profile?.date || '';
  const levelLabel = LEVELS.find(l => l.key === T.level)?.label || '';
  const targetNote = target.students ? `${T.months} oyda o‘rtacha ${fmtNum(target.students.to)} ta o‘quvchi (hozir ${fmtNum(target.students.from)}, +${fmtNum(Math.max(0, target.students.to - target.students.from))})`
    : !target.confirmed ? `Maqsad kiritilmagan — barcha mezonlar joriy qilinsa ≈ ×${String(target.mult).replace('.', ',')} o‘sish`
    : (target.mode === 'manual' ? 'Maqsad qo‘lda kiritilgan' : `Maqsad avtomatik hisoblangan (${levelLabel} daraja)`) + (T.goalType === 'total' ? ` · ${T.months} oyda jami ${fmtNum(T.periodTotal)} (oyiga ${fmtNum(T.total)})` : ` · ${T.months} oyda`);

  return (
    <div className="dash">
      <div className="dhead">
        <div className="dhead-t">
          <div className="dh-main">Biznes Diagnostika Dashboard</div>
          <div className="dh-sub">{company}{date ? ' — ' + date : ''}</div>
        </div>
        <div className="dhead-a no-print">
          {!share && <Link className="dbtn violet" to="bottleneck">🚧 Bottleneck</Link>}
          {!share && <Link className="dbtn green" to="reja">💡 Yechim</Link>}
        </div>
      </div>

      <div className="dmain">
        {noData && (
          <div className="dnote no-print">Hali diagnostika javoblari kiritilmagan.{!share && <>{' '}
            <Link to="cjm">CJM diagnostikani boshlash →</Link> · <Link to="ejm">EJM diagnostikani boshlash →</Link></>}</div>
        )}
        {nChanged > 0 ? (
          <div className="simbar">
            <span className="sim-tag">🧪 SIMULYATSIYA</span>
            <span><b>{nChanged}</b> ta mezon o‘zgartirildi · jami sotuv <b>{fmtNum(totalSales(cfg.vals))} {fmtAdd(totalSales(F.now) - totalSales(cfg.vals))}</b>{' '}
              (<b>{fmtDelta(deltaPct(totalSales(F.now), totalSales(cfg.vals)))}</b>) · maqsad <b>{fmtNum(T.total)}</b></span>
            <span style={{ flex: 1 }} />
            <button className="dbtn light no-print" onClick={resetSim}>↺ Asl holatga qaytarish</button>
            {fullEdit && <button className="dbtn solid no-print" onClick={applySim}>✓ Diagnostikaga saqlash</button>}
          </div>
        ) : (
          <div className="dlegend">
            <b>Holat:</b>
            <span className="lg green">✓ Mavjud (HA)</span>
            <span className="lg amber">⚠ Qisman</span>
            <span className="lg red">✗ Mavjud emas (YO‘Q)</span>
            <span className="lg-hint no-print">💡 Istalgan element ustiga bosing — mezonlarni o‘zgartirib, voronkaga ta’sirini jonli ko‘ring{share ? ' (o‘zgarishlar saqlanmaydi)' : ''}</span>
          </div>
        )}
        <div className="dgrid">
          <div className="dpanel">
            <div className="dp-head"><span className="dp-icon">📢</span><div>
              <div className="dp-title">TASHQI TIZIM (Frontend)</div>
              <div className="dp-sub">Mijoz ko‘radigan kanallar va materiallar</div></div></div>
            <div className="slist">{renderItems(FRONTEND_ITEMS)}</div>
          </div>

          <div className={'board' + (target.confirmed ? ' has-target' : ' no-target') + (motion ? ' motion' : ' still')}
            style={{ '--kc': scale.cur, '--kt': scale.tgt, gridTemplateColumns: `minmax(0, ${scale.cur}fr) var(--mid) minmax(0, ${scale.tgt}fr)` }}>
            <div className={'fhead cur' + (fullEdit ? ' fh-click' : '')} onClick={fullEdit ? () => setEditFunnel(true) : undefined} title={fullEdit ? 'Voronka raqamlarini o‘zgartirish' : undefined}>
              <div className="fh-title">{nChanged ? 'HOZIRGI HOLAT + O‘ZGARISHLAR' : 'HOZIRGI HOLAT'}</div>
              <div className="fh-sub">{nChanged ? 'Simulyatsiya natijasi (amaldagiga nisbatan)' : 'Amaldagi natija'}</div>
            </div>
            <div className="tile overall">
              <div className="tl-label">Umumiy natija</div>
              <div className="tl-pct">{overall !== null ? pctTxt(overall) : '—'}</div>
              <div className="tl-sub">{ovC.answered && ovE.answered ? 'CJM + EJM o‘rtacha' : ovC.answered ? 'CJM natijasi' : ovE.answered ? 'EJM natijasi' : 'CJM + EJM'}</div>
              {overall !== null && overall0 !== null && Math.abs(overall - overall0) >= 0.05 &&
                <div className={'tl-delta ' + (overall > overall0 ? 'up' : 'down')}>{overall > overall0 ? '▲ +' : '▼ −'}{Math.abs(overall - overall0).toFixed(1).replace('.', ',')} p.</div>}
            </div>
            <div className={'fhead tgt' + (fullEdit ? ' fh-click' : '')} onClick={fullEdit ? () => setEditTarget(true) : undefined} title={fullEdit ? 'Maqsadni o‘zgartirish' : undefined}>
              <div className="fh-title">MAQSAD</div>
              <div className="fh-sub">{targetNote}</div>
              {T.months > 1 && !levelGoal && (
                <div className="fh-seg no-print" role="group" aria-label="Ko‘rsatish davri" onClick={e => e.stopPropagation()}>
                  <button className={periodK === 1 ? 'on' : ''} onClick={() => setSumMode('month')}>Oyiga</button>
                  <button className={periodK > 1 ? 'on' : ''} onClick={() => setSumMode('period')}>{T.months} oyda jami</button>
                </div>
              )}
            </div>

            {SCORE_TILES.map(t => {
              const qs = Q.cjm.filter(q => q.block.id === t.block);
              const s = scoreOf(qs, eff.cjm), s0 = scoreOf(qs, base.cjm);
              const blk = qs[0]?.block;
              const stages = cfg.stages.map((st, i) => ({ st, i })).filter(x => x.st.group === t.key); // shu biznesda faol bosqichlar
              if (!stages.length) return null; // guruhda faol bosqich qolmasa — o'rtadagi ko'rsatkich ham ko'rinmaydi
              const col = (vals, rates, baseVals, rows) => (
                <div className={'fgroup g-' + t.key + (rows ? ' tgt' : ' cur')}>
                  {stages.map(({ st, i }) => (
                    <StageRow key={st.key} stage={st} index={i} value={vals[st.key] || 0} pct={st.key === cfg.chain[0] || st.key === 'qayta' ? '' : rateTxt(rates[st.key])}
                      base={baseVals ? baseVals[st.key] || 0 : null} label={cfg.labels[st.key]}
                      enough={rows ? rows.find(r => r.key === st.key)?.sufficient : false} sim={!rows && nChanged > 0}
                      balls={balls(vals[st.key] || 0)} seed={rows ? i + 31 : i + 1} />
                  ))}
                </div>
              );
              return (
                <React.Fragment key={t.key}>
                  {col(F.now, nowRates, nChanged ? cfg.vals : null)}
                  <button className={'tile g-' + t.key} title="Blok mezonlarini ochish"
                    onClick={() => setModal({ kind: 'cjm', title: blk?.name || t.label, icon: blk?.em || '📊', blockId: t.block })}>
                    <div className="tl-label">{t.label}</div>
                    <div className="tl-pct">{s.answered ? pctTxt(s.pct) : '—'}</div>
                    {s.pct !== s0.pct && <div className={'tl-delta ' + (s.pct > s0.pct ? 'up' : 'down')}>{s.pct > s0.pct ? '▲ +' : '▼ −'}{Math.abs(s.pct - s0.pct).toFixed(1).replace('.', ',')} p.</div>}
                  </button>
                  {col(tVals, T.rates, tBase, T.rows)}
                </React.Fragment>
              );
            })}

            <Total tone="cur" now={totalSales(F.now)} base={nChanged ? totalSales(cfg.vals) : null} sim={nChanged > 0} label={levelGoal ? 'O‘quvchilar — o‘rtacha:' : 'Jami sotuv — oyiga:'} />
            <div className="tile tl-slate">
              <div className="tl-label">Jamoa (EJM)</div>
              <div className="tl-pct">{ovE.answered ? pctTxt(ovE.pct) : '—'}</div>
            </div>
            <Total tone="tgt" now={T.total * periodK} base={totalSales(cfg.vals) * periodK} label={periodK > 1 ? `Maqsad — ${T.months} oyda jami:` : levelGoal ? `Maqsad — ${T.months} oyda o‘rtacha:` : 'Maqsad — oyiga:'} />
          </div>

          <div className="dpanel">
            <div className="dp-head"><span className="dp-icon">⚙️</span><div>
              <div className="dp-title">ICHKI TIZIM (Backend)</div>
              <div className="dp-sub">Jarayonlar va tizimlar</div></div></div>
            <div className="slist">{renderItems(BACKEND_ITEMS)}</div>
            <div className="dp-sep">👥 JAMOA — xodim yo‘li (EJM)</div>
            <div className="slist">
              {ejmBlocks.map(b => {
                const qs = Q.ejm.filter(q => q.block.id === b.id);
                return <StatusItem key={b.id} icon={b.em} label={b.name} st={statusOfPct(scoreOf(qs, eff.ejm))}
                  changed={qs.some(q => changedIds.ejm.has(q.id))}
                  onClick={() => setModal({ kind: 'ejm', title: b.name, icon: b.em, blockId: b.id })} />;
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="dmain" style={{ paddingTop: 0 }}>
        <div className={'savebar' + (saving.share > 0 ? ' on' : '')}>
          <div className="sv-t">
            <b>💰 Ichki tizim hisobiga reklama byudjeti tejalishi</b>
            <span>Jarayonlar, CRM, skript va jamoa tartibga kelgani sari bir xil natija uchun kamroq reklama kerak bo‘ladi — to‘liq joriy qilinganda {Math.round(MAX_BUDGET_SAVING * 100)}% gacha.</span>
          </div>
          <div className="sv-bar"><i style={{ width: (saving.share / MAX_BUDGET_SAVING * 100) + '%' }} /><em style={{ left: '20%' }}>10%</em><em style={{ left: '100%' }}>50%</em></div>
          <div className="sv-n">
            <b>− {String(Math.round(saving.share * 1000) / 10).replace('.', ',')}%</b>
            <span>{T.budget.known
              ? <>{fmtMoney(T.budget.monthly, cfg, false)} → <b>{fmtMoney(T.budget.monthly * (1 - saving.share), cfg, false)}</b> / oy{saving.share > 0 && <> · tejash {fmtMoney(T.budget.monthly * saving.share, cfg)}</>}</>
              : 'summani ko‘rish uchun reklama byudjetini kiriting'}</span>
            <small>Ichki tizim bali: {Math.round(saving.s0 * 100)}%{saving.s1 !== saving.s0 && <> → {Math.round(saving.s1 * 100)}%</>}</small>
          </div>
        </div>
      </div>

      {modal && (
        <ItemModal modal={modal} questions={modalQs} base={base[modal.kind]} eff={eff[modal.kind]}
          onSet={(id, v) => setAnswer(modal.kind, id, v)} onResetGroup={qs => resetGroup(modal.kind, qs)}
          onClose={() => setModal(null)} labels={cfg.labels} stages={cfg.stages} factVals={cfg.vals} nowVals={F.now} whatIf={whatIf} />
      )}
      {editFunnel && (
        <FunnelModal cfg={cfg} onClose={() => setEditFunnel(false)}
          onSave={f => { update({ funnel: { ...(diag.funnel || {}), ...f } }, { immediate: true }); setEditFunnel(false); }} />
      )}
      {editTarget && (
        <TargetModal cfg={cfg} bench={bench} initial={target} onClose={() => setEditTarget(false)}
          onSave={t => { update({ funnel: { ...(diag.funnel || {}), target: t } }, { immediate: true }); setEditTarget(false); }} />
      )}
    </div>
  );
}
