import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDiag } from './DiagLayout.jsx';
import { tierQuestions } from '../lib/tiers.js';
import { getBlocks, getQuestions, scoreOf, pcolor } from '../lib/model.js';

const W = 132, H = 76;
const LEVEL = p => (p <= 20 ? 'Kritik' : p <= 40 ? 'Zaif' : p <= 60 ? 'Rivojlanmoqda' : p <= 80 ? 'Boshqariladi' : 'Tizimlashgan');

/* Bitta bo'lim — quvur bo'lagi. Ball qancha past bo'lsa, quvur o'rtasi shuncha torayadi
   va oldida o'ta olmayotgan mijozlar (nuqtalar) to'planadi. */
function Segment({ title, icon, sc, active, onClick, unit }) {
  const has = sc.answered > 0;
  const p = has ? sc.pct : 100;
  const open = Math.max(0.1, p / 100);          // quvur o'tkazuvchanligi
  const t = (H - 8) * (1 - open) / 2;           // yuqori/pastki devorning ichkariga egilishi
  const color = has ? pcolor(sc.pct) : '#A7B0C0';
  const y0 = 4, y1 = H - 4;
  const d = `M0,${y0} C${W * 0.32},${y0} ${W * 0.3},${y0 + t} ${W / 2},${y0 + t} C${W * 0.7},${y0 + t} ${W * 0.68},${y0} ${W},${y0}`
    + ` L${W},${y1} C${W * 0.68},${y1} ${W * 0.7},${y1 - t} ${W / 2},${y1 - t} C${W * 0.3},${y1 - t} ${W * 0.32},${y1} 0,${y1} Z`;
  const gap = (y1 - y0) - 2 * t;                // eng tor joy balandligi
  // To'planib qolgan mijozlar: ball 60% dan past bo'lsa
  const stuck = has && sc.pct < 60 ? Math.round((1 - sc.pct / 100) * 12) : 0;
  const dots = [];
  for (let i = 0; i < stuck; i++) {
    const col = Math.floor(i / 4), row = i % 4;
    dots.push(<circle key={i} cx={9 + col * 9 + (row % 2) * 3} cy={H / 2 - 15 + row * 10} r="3.6" />);
  }
  const problems = sc.total - sc.answered + 0; // javob berilmaganlar alohida
  return (
    <button className={'pseg' + (active ? ' on' : '') + (has ? '' : ' empty')} onClick={onClick} title={has ? `${title}: ${sc.pct}% — ${LEVEL(sc.pct)}` : `${title}: javob berilmagan`}>
      <div className="pseg-t"><span>{icon}</span> {title}</div>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
        <path d={d} fill={color} fillOpacity={has ? 0.28 : 0.12} stroke={color} strokeWidth="2.5" strokeDasharray={has ? '' : '5 4'} />
        {has && <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke={color} strokeWidth={Math.max(2, gap * 0.45)} strokeLinecap="butt"
          strokeDasharray="7 9" className="pflow" style={{ animationDuration: (0.6 + (1 - open) * 2.4) + 's' }} />}
        <g fill="#7f1d1d" stroke="#fff" strokeWidth="0.8" className="pstuck">{dots}</g>
      </svg>
      <div className="pseg-b">
        {has ? <><b style={{ color }}>{String(sc.pct).replace('.', ',')}%</b><small>{LEVEL(sc.pct)}{stuck > 0 ? ` · ${unit} o‘ta olmayapti` : ''}</small></>
          : <><b style={{ color }}>—</b><small>javob yo‘q ({problems} mezon)</small></>}
      </div>
    </button>
  );
}

function Row({ kind, title, unit, state, tier }) {
  const [openId, setOpenId] = useState(null);
  const ans = state.ans || {};
  const blocks = useMemo(() => getBlocks(kind, state.ind), [kind, state.ind]);
  const Q = useMemo(() => tierQuestions(kind, state.ind, tier), [kind, state.ind, tier]);
  const overall = scoreOf(Q, ans);
  const scored = blocks.map(b => ({ b, sc: scoreOf(Q.filter(q => q.block.id === b.id), ans) }));
  const worst = scored.filter(x => x.sc.answered).sort((a, c) => a.sc.pct - c.sc.pct).slice(0, 3);
  const open = blocks.find(b => b.id === openId);

  return (
    <div className="card pad brow">
      <div className="brow-h">
        <h3>{title}</h3>
        <span className="brow-ov" style={{ color: overall.answered ? pcolor(overall.pct) : 'var(--muted)' }}>
          {overall.answered ? String(overall.pct).replace('.', ',') + '%' : '—'}</span>
        <span className="brow-sub">{overall.answered} / {overall.total} mezonga javob berilgan</span>
        {worst.length > 0 && <span className="brow-worst">Eng tor joylar: {worst.map((x, i) => (
          <button key={x.b.id} onClick={() => setOpenId(x.b.id)} style={{ color: pcolor(x.sc.pct) }}>{i + 1}. {x.b.name} ({String(x.sc.pct).replace('.', ',')}%)</button>))}</span>}
      </div>
      {!overall.answered && <div className="note">Bu diagnostika hali o‘tkazilmagan. <Link to={`../${kind}`}>Auditni boshlash →</Link></div>}
      <div className="pipe">
        <div className="pipe-in">{unit === 'mijoz' ? 'Mijozlar' : 'Nomzodlar / xodimlar'} →</div>
        {scored.map(({ b, sc }) => <Segment key={b.id} title={b.name} icon={b.em} sc={sc} unit={unit} active={b.id === openId} onClick={() => setOpenId(b.id === openId ? null : b.id)} />)}
        <div className="pipe-out">→ Natija</div>
      </div>
      {open && (
        <div className="psub">
          <div className="psub-h">{open.em} <b>{open.name}</b> — ichki bo‘limlar <button onClick={() => setOpenId(null)}>× yopish</button></div>
          <div className="pipe">
            {open.subs.map((sb, si) => {
              const qs = Q.filter(q => q.subKey === `${open.id}-${si}`);
              return <Segment key={si} title={sb.s} icon="" sc={scoreOf(qs, ans)} unit={unit} onClick={() => {}} />;
            })}
          </div>
          <div className="psub-list">
            {open.subs.map((sb, si) => {
              const qs = Q.filter(q => q.subKey === `${open.id}-${si}`);
              const bad = qs.filter(q => { const v = ans[q.id]?.v; return v && v !== 'HA' && v !== 'N/A'; });
              if (!bad.length) return null;
              return <div key={si}><b>{sb.s}</b> — {bad.length} ta muammo: <span>{bad.slice(0, 4).map(q => q.text.replace(/\?$/, '')).join(' · ')}{bad.length > 4 ? ' …' : ''}</span></div>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* Bottleneck: CJM va EJM bo'limlari quvur ko'rinishida — qayerda oqim tiqilib qolayotgani ko'rinadi */
export default function Bottleneck() {
  const { diag } = useDiag();
  return (
    <section className="screen bneck"><div className="wrap wide">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap', marginBottom: 14 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 style={{ fontSize: 26 }}>🚧 Bottleneck — tor joylar</h1>
          <p style={{ color: 'var(--muted)' }}>Har bir bo‘lim — quvur bo‘lagi. Ball qancha past bo‘lsa, quvur shuncha tor: oqim sekinlashadi va oldida odamlar to‘planib qoladi. Bo‘lim ustiga bossangiz, ichki bo‘limlari ochiladi.</p>
        </div>
        <div className="blegend no-print">
          {[[90, 'Tizimlashgan'], [70, 'Boshqariladi'], [50, 'Rivojlanmoqda'], [30, 'Zaif / kritik']].map(([p, n]) => <span key={p}><i style={{ background: pcolor(p) }} />{n}</span>)}
          <button className="btn ghost sm" onClick={() => window.print()}>🖨 Chop etish</button>
        </div>
      </div>
      <Row kind="cjm" title="CJM — mijoz yo‘li" unit="mijoz" state={diag.cjm || {}} tier={diag.tier} />
      <Row kind="ejm" title="EJM — xodim yo‘li" unit="xodim" state={diag.ejm || {}} tier={diag.tier} />
    </div></section>
  );
}
