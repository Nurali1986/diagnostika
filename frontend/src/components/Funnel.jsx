import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fmtNum, fmtDelta, fmtAdd, deltaPct } from '../lib/model.js';

/* Qiymat o'zgarganda raqamni silliq "sanab" boradi */
export function useTween(value, ms = 450) {
  const [v, setV] = useState(value);
  const cur = useRef(value);
  useEffect(() => {
    const a = cur.current;
    if (a === value) return;
    // Yashirin oynada brauzer animatsiyani to'xtatadi — eski son qotib qolmasligi uchun darhol yangilaymiz
    if (document.hidden) { cur.current = value; setV(value); return; }
    const start = performance.now();
    let raf;
    const tick = t => {
      const p = Math.min(1, (t - start) / ms);
      const x = a + (value - a) * (1 - Math.pow(1 - p, 3));
      cur.current = x; setV(x);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return v;
}

export function Num({ value }) {
  const v = useTween(value);
  const done = Math.abs(v - value) < 1e-9;
  return <>{fmtNum(done ? value : v)}</>;
}

export function Delta({ now, base, className = '' }) {
  const p = deltaPct(now, base);
  if (Math.abs(p) < 0.005) return null;
  return <span className={`delta ${p > 0 ? 'up' : 'down'} ${className}`}>{p > 0 ? '▲' : '▼'} {fmtDelta(p)}</span>;
}

/* Simulyatsiya qo'shimchasi: «90 000 + 120» ko'rinishidagi «+ 120» qismi */
export function Plus({ d }) {
  const v = useTween(d);
  if (Math.abs(d) < 0.05) return null;
  return <span className={'plus ' + (d > 0 ? 'up' : 'down')}>{fmtAdd(Math.abs(v - d) < 1e-9 ? d : v)}</span>;
}

const WIDTHS = [100, 94, 88, 82, 76, 70, 64, 58];

/* Bosqich ichida tepadan pastga oqib tushayotgan sharikchalar (mijozlar oqimi).
   Har birining joyi, tezligi, kattaligi va chayqalishi tasodifiy — xaotik harakat. */
const rnd = seed => { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
function Balls({ n, seed }) {
  const list = useMemo(() => Array.from({ length: n }, (_, i) => {
    const r = k => rnd(seed * 97 + i * 13 + k);
    const t = 1.6 + r(1) * 1.8;
    return {
      left: (8 + r(2) * 84).toFixed(1) + '%',
      '--s': (6 + r(3) * 5).toFixed(1) + 'px',
      '--dx': ((r(4) - 0.5) * 34).toFixed(0) + 'px',
      animationDuration: t.toFixed(2) + 's',
      animationDelay: (-r(5) * t).toFixed(2) + 's', // manfiy — sahifa ochilganda hammasi bir joydan boshlanmasin
    };
  }), [n, seed]);
  if (!n) return null;
  return <span className="fballs" aria-hidden="true">{list.map((st, i) => <i key={i} style={st} />)}</span>;
}

/* Voronkaning bitta qatori (bosqichi).
   sim bo'lsa: «asl son + qo'shimcha» ko'rinishida chiqadi (masalan 90 000 + 120). */
export function StageRow({ stage, index, value, base, pct, label, enough, sim, balls = 0, seed }) {
  const w = WIDTHS[index] || 58;
  // --d: bo'lakning pastki qirrasi har tomondan qancha torayishi (keyingi qator kengligiga mos)
  return (
    <div className="fstage" style={{ width: w + '%', '--d': (300 / w).toFixed(2) + '%' }}>
      <i className="f-lid" />
      <Balls n={balls} seed={seed ?? index + 1} />
      <span className="fs-icon">{stage.icon}</span>
      <div className="fs-info">
        <div className="fs-label" title={label}>{label}</div>
        <div className="fs-num">{sim ? <>{fmtNum(base)} <Plus d={value - base} /></> : <Num value={value} />}</div>
      </div>
      <div className="fs-right">
        {enough ? <span className="delta ok" title="Hozirgi son maqsad uchun yetarli — bu bosqichni oshirish shart emas">✓ yetarli</span>
          : base != null && <Delta now={value} base={base} />}
        <div className="fs-pct" title="Oldingi bosqichdan o‘tish foizi">{pct}</div>
      </div>
    </div>
  );
}

export function Total({ tone, now, base, sim, label }) {
  return (
    <div className={'ftotal ' + tone}>
      <span>{label || 'Jami sotuv:'}</span>
      <span className="ft-num">
        {base != null && <Delta now={now} base={base} />}{' '}
        {sim ? <>{fmtNum(base)} <Plus d={now - base} /></> : <Num value={now} />}
      </span>
    </div>
  );
}
