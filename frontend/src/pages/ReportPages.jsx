import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import {
  makeEngines, answered, combinedGroups, combinedStages, STAGE_META, stageTable, roadmapHtml, problemCardHtml,
  allServices, recommendedKeys, chosenKeys, hasSelection, servicesPatch, proposalHtml, printHtml, fmtSum, chip, KIND_NAME,
} from '../lib/report.js';

const Html = ({ html, className }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;

function useEngines() {
  const { diag } = useDiag();
  const key = JSON.stringify([diag.cjm && diag.cjm.ans, diag.ejm && diag.ejm.ans, diag.cjm && diag.cjm.ind, diag.cjm && diag.cjm.profile]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => makeEngines(diag), [key]);
}

function Empty({ em, title }) {
  return (
    <section className="screen no-print"><div className="wrap"><div className="card pad empty"><span className="em">{em}</span>
      <h3>{title}</h3><p style={{ margin: '8px 0 16px' }}>Avval CJM yoki EJM diagnostikasini to‘ldiring.</p>
      <Link className="btn" to="../cjm">CJM diagnostika</Link>{' '}<Link className="btn ghost" to="../ejm">EJM diagnostika</Link>
    </div></div></section>
  );
}

const PrintRoot = () => <div id="printarea" />;

/* ---------------- Muammolar ---------------- */
const PFILTERS = [['all', 'Barchasi'], ['P0', 'P0 — kritik'], ['P1', 'P1 — yuqori'], ['P2', 'P2 — o‘rta'], ['P3', 'P3 — past'], ['QW', 'Quick wins']];

export function ProblemsPage() {
  const E = useEngines();
  const [f, setF] = useState('all');
  const [kf, setKf] = useState('all');
  const groups = useMemo(() => combinedGroups(E), [E]);
  if (!answered(E)) return <><Empty em="🔍" title="Muammolar hali aniqlanmagan" /><PrintRoot /></>;
  if (!groups.length) return (
    <section className="screen no-print"><div className="wrap"><div className="card pad empty"><span className="em">✅</span>
      <h3>Muammo aniqlanmadi</h3><p style={{ marginTop: 8 }}>Javob berilgan mezonlar bo‘yicha «yo‘q» yoki «qisman» holat topilmadi.</p></div></div></section>
  );
  const list = groups.filter(g => (kf === 'all' || g.kind === kf) && (f === 'all' || g.pr === f || (f === 'QW' && g.sub.ip >= 4 && g.sub.ef <= 2)));
  const cnt = k => groups.filter(g => g.kind === k).length;
  const print = () => printHtml(E.cjm.pHead('Muammolar, ildiz sabablar va yechimlar', `CJM + EJM · jami ${list.length} ta sistemaviy muammo`)
    + list.map(g => problemCardHtml(E, g)).join('') + E.cjm.pFoot());

  return (
    <>
      <section className="screen no-print"><div className="wrap">
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Muammolar, ildiz sabablar va yechimlar</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
          Mijoz yo‘li (CJM) va xodim yo‘li (EJM) bo‘yicha umumiy ro‘yxat. Bir xil ildiz sababdan kelib chiqqan mezonlar bitta sistemaviy muammo sifatida guruhlangan.
        </p>
        <div className="filters">
          {[['all', `Barchasi · ${groups.length}`], ['cjm', `CJM · ${cnt('cjm')}`], ['ejm', `EJM · ${cnt('ejm')}`]].map(([k, n]) => (
            <button key={k} className={kf === k ? 'on' : ''} onClick={() => setKf(k)}>{n}</button>))}
        </div>
        <div className="filters">
          {PFILTERS.map(([k, n]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{n}</button>)}
        </div>
        <Html html={list.map(g => problemCardHtml(E, g)).join('') || '<div class="card pad empty">Bu filtr bo‘yicha muammo yo‘q.</div>'} />
        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <button className="btn ghost" onClick={print}>🖨 Muammolarni chop etish</button>
          <Link className="btn" to="../reja">30/60/90 rejaga o‘tish →</Link>
        </div>
      </div></section>
      <PrintRoot />
    </>
  );
}

/* ---------------- 30/60/90 ---------------- */
export function RoadmapPage() {
  const E = useEngines();
  const { access } = useDiag();
  const owner = access?.role === 'egasi'; // biznes egasiga — konsultatsiya, jamoaga — tijorat taklifi
  const st = useMemo(() => combinedStages(E), [E]);
  if (!st.some(a => a.length)) return <><Empty em="🗓️" title="Reja uchun ma’lumot yetarli emas" /><PrintRoot /></>;
  const print = () => printHtml(E.cjm.pHead('30 / 60 / 90 kunlik bajarish rejasi', 'CJM + EJM · har bir qator — bajarilishi shart bo‘lgan vazifa') + roadmapHtml(E) + E.cjm.pFoot());
  return (
    <>
      <section className="screen no-print"><div className="wrap">
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>30 / 60 / 90 kunlik bajarish rejasi</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 18 }}>CJM va EJM bo‘yicha umumiy reja. Har bir qator — bajarilishi shart bo‘lgan aniq vazifa, mas’uli va muddati bilan.</p>
        {STAGE_META.map((m, i) => (
          <div className="card pad" style={{ marginBottom: 16 }} key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <div style={{ width: 8, height: 34, borderRadius: 99, background: m.c }} />
              <div><h3>{m.t}</h3><div style={{ color: 'var(--muted)', fontSize: 13 }}>{m.sub} · {E.cjm.dtFrom(m.from)} — {E.cjm.dtFrom(m.to)}</div></div>
              <div style={{ marginLeft: 'auto', fontWeight: 800, color: m.c }}>{st[i].length} vazifa</div>
            </div>
            <Html html={stageTable(E, st[i], m.from, m.to)} />
          </div>
        ))}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn ghost" to="../muammolar">← Muammolar</Link>
          <button className="btn ghost" onClick={print}>🖨 Rejani chop etish</button>
          {owner || !access?.money
            ? <Link className="btn" to="../konsultatsiya">📞 Konsultatsiyaga yozilish →</Link>
            : <Link className="btn" to="../taklif">Tijorat taklifi →</Link>}
        </div>
      </div></section>
      <PrintRoot />
    </>
  );
}

/* ---------------- Tijorat taklifi ---------------- */
export function ProposalPage() {
  const { diag, update, access } = useDiag();
  const E = useEngines();
  const has = answered(E) > 0;
  const canPrice = access.moneyEdit; // narxlarni qo'lda yozish
  const rec = useMemo(() => recommendedKeys(E), [E]);
  const recSet = useMemo(() => new Set(rec.map(r => r.key)), [rec]);
  const services = useMemo(() => allServices(diag.prices), [diag.prices]);
  const setPrice = (key, v) => {
    const prices = { ...(diag.prices || {}) };
    if (v === '' || v === null) delete prices[key]; else prices[key] = Math.max(0, Number(v) || 0);
    update({ prices });
  };
  const keys = chosenKeys(diag);
  const discount = (diag.cjm || {}).discount || (diag.ejm || {}).discount || 0;

  // Birinchi ochilishda: tavsiya etilgan 8 ta xizmat belgilanadi (eski instrumentdagidek)
  useEffect(() => {
    if (has && !hasSelection(diag)) update(servicesPatch(diag, rec.slice(0, 8).map(r => r.key), discount));
  }, [has]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!has) return <><Empty em="🧾" title="Taklif uchun ma’lumot yetarli emas" /><PrintRoot /></>;
  const toggle = k => update(servicesPatch(diag, keys.includes(k) ? keys.filter(x => x !== k) : [...keys, k], discount));
  const setDisc = v => update(servicesPatch(diag, keys, Math.max(0, Math.min(100, +v || 0))));
  const doc = proposalHtml(E, diag, keys, discount);
  const sum = services.filter(s => keys.includes(s.key)).reduce((a, s) => a + s.p, 0);

  return (
    <>
      <section className="screen no-print"><div className="wrap">
        <div className="card pad no-print" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 4 }}>Taklifga kiritiladigan xizmatlar</h3>
          <p style={{ color: 'var(--muted)', fontSize: 13.5, marginBottom: 12 }}>
            CJM va EJM diagnostikasi natijasiga ko‘ra tavsiya etilganlari belgilangan. Kerakli xizmatlarni qo‘shing yoki olib tashlang.{canPrice ? ' Narxni shu biznes uchun qo‘lda yozishingiz mumkin — bo‘sh qoldirilsa standart narx ishlatiladi.' : ''}
          </p>
          {['cjm', 'ejm'].map(kind => (
            <div key={kind} style={{ marginBottom: 10 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--muted)', margin: '10px 0 4px' }} dangerouslySetInnerHTML={{ __html: `${chip(kind)} ${KIND_NAME[kind]}` }} />
              {services.filter(s => s.kind === kind).map(s => (
                <label className="svc-row" style={{ cursor: 'pointer' }} key={s.key}>
                  <input type="checkbox" checked={keys.includes(s.key)} onChange={() => toggle(s.key)} style={{ width: 18, height: 18, accentColor: '#2F62EE' }} />
                  <span><b>{s.n}</b> {recSet.has(s.key) && <span className="pill P0" style={{ background: 'var(--green)' }}>Tavsiya etiladi</span>}
                    <small>{s.d}{s.src === 2 ? ' · narx Toshkent bozoridagi taxminiy qiymat asosida' : ''}</small></span>
                  {canPrice ? (
                    <span className="pr" onClick={e => e.preventDefault()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                      <input type="number" min="0" step="100000" value={s.custom ? s.p : ''} placeholder={String(s.std)} title="Shu biznes uchun narx (bo‘sh — standart narx)"
                        onChange={e => setPrice(s.key, e.target.value)} style={{ width: 140, textAlign: 'right', padding: '6px 8px', border: '1.5px solid var(--line)', borderRadius: 8, fontWeight: 800 }} />
                      <small style={{ fontWeight: 600, color: s.custom ? 'var(--blue)' : 'var(--muted)' }}>{s.custom ? `standart: ${fmtSum(s.std)}` : fmtSum(s.std)}</small>
                    </span>
                  ) : <span className="pr">{fmtSum(s.p)}</span>}
                </label>
              ))}
            </div>
          ))}
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 14, flexWrap: 'wrap' }}>
            <div className="fld" style={{ maxWidth: 180 }}><label>Chegirma, %</label>
              <input type="number" min="0" max="100" value={discount} onChange={e => setDisc(e.target.value)} /></div>
            <div style={{ marginTop: 14, fontWeight: 800 }}>Jami: {fmtSum(Math.round(sum * (1 - discount / 100)))}</div>
            <button className="btn" onClick={() => printHtml(doc)} style={{ marginTop: 14 }}>📄 PDF qilib chiqarish</button>
            <div style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 14, maxWidth: 360 }}>
              Chop etish oynasida «Printer» sifatida <b>«Save as PDF» / «PDF sifatida saqlash»</b> ni tanlang.
            </div>
          </div>
        </div>
        <Html className="doc" html={doc} />
      </div></section>
      <PrintRoot />
    </>
  );
}
