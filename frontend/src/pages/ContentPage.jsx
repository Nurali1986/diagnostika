import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useDiag } from './DiagLayout.jsx';
import { scoreOf } from '../lib/model.js';
import { questionsFor } from '../lib/tiers.js';

import {
  GOALS, CTYPES, VTYPES, FORMATS, STATUSES, DONE, STATUS_COLOR, IDEA_STATUSES, DEFAULT_PLAN,
  monthKey, monthName, shiftMonth, weekday, fmtDate, nextDay, inMonth, strategy, pipeline, countBy,
} from '../lib/content.js';

const Err = ({ children }) => (children ? <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{children}</div> : null);
const pct = v => (v == null ? '—' : Math.round(v * 100) + '%');
const Sel = ({ value, list, onChange, disabled, empty = '—' }) => (
  <select value={value || ''} disabled={disabled} onChange={e => onChange(e.target.value)}>
    <option value="">{empty}</option>{list.map(x => <option key={x}>{x}</option>)}{value && !list.includes(value) && <option>{value}</option>}
  </select>
);
const goalCls = g => GOALS.find(x => x.key === g)?.cls || '';
const EMPTY = { kind: 'plan', day: '', time: '', goal: '', ctype: '', vtype: '', format: '', status: 'Reja', title: '', hook: '', script: '', cta: '', ref: '', link: '', owner: '', score: '', views: '', comments: '' };

/* ---------- Kontent oynasi (reja yoki g'oya) ---------- */
function ItemModal({ item, canDelete, people, onSave, onDelete, onClose }) {
  const [f, setF] = useState({ ...EMPTY, ...Object.fromEntries(Object.entries(item).map(([k, v]) => [k, v ?? ''])) });
  const set = k => e => setF({ ...f, [k]: e && e.target ? e.target.value : e });
  const idea = f.kind === 'idea', isNew = !item.id;
  return (
    <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mo-box" role="dialog" aria-modal="true" style={{ width: 820 }}>
        <div className="mo-head"><span className="mo-icon">{idea ? '💡' : '🎬'}</span><div><h3>{isNew ? (idea ? 'Yangi g‘oya' : 'Yangi kontent') : (idea ? 'G‘oya' : 'Kontent')}</h3>
          {!idea && f.day && <div className="mo-sub">{weekday(f.day)}, {fmtDate(f.day)}{f.time ? ` · ${f.time}` : ''}</div>}</div></div>
        <form className="pf" style={{ padding: 18, overflow: 'auto' }} onSubmit={e => { e.preventDefault(); onSave(f); }}>
          <div className="tgrid">
            {!idea && <div className="fld"><label>Sana</label><input type="date" value={f.day} onChange={set('day')} /></div>}
            {!idea && <div className="fld"><label>Vaqti</label><input type="time" value={f.time} onChange={set('time')} /></div>}
            <div className="fld"><label>Maqsadi</label><Sel value={f.goal} list={GOALS.map(g => g.key)} onChange={set('goal')} /></div>
            <div className="fld"><label>Kontent turi</label><Sel value={f.ctype} list={CTYPES} onChange={set('ctype')} /></div>
            <div className="fld"><label>Video turi</label><Sel value={f.vtype} list={VTYPES} onChange={set('vtype')} /></div>
            {!idea && <div className="fld"><label>Format</label><Sel value={f.format} list={FORMATS} onChange={set('format')} /></div>}
            <div className="fld"><label>Holati</label><Sel value={f.status} list={idea ? IDEA_STATUSES : STATUSES} onChange={set('status')} /></div>
            {!idea && <div className="fld"><label>Mas’ul</label><input list="cpl" value={f.owner} onChange={set('owner')} /></div>}
            <div className="fld"><label>{idea ? 'Baho' : 'Ball'}</label><input type="number" min="0" step="1" value={f.score} onChange={set('score')} /></div>
            {idea && <div className="fld"><label>Ko‘rishlar (prosmotr)</label><input type="number" min="0" value={f.views} onChange={set('views')} /></div>}
            {idea && <div className="fld"><label>Kommentlar</label><input type="number" min="0" value={f.comments} onChange={set('comments')} /></div>}
          </div>
          {!idea && <div className="fld"><label>Video nomi</label><input value={f.title} onChange={set('title')} /></div>}
          <div className="fld"><label>Hook (birinchi 3 soniya)</label><textarea rows={2} value={f.hook} onChange={set('hook')} autoFocus={isNew} /></div>
          <div className="fld"><label>{idea ? 'Kontent nima haqida?' : 'Ssenariy'}</label><textarea rows={idea ? 3 : 7} value={f.script} onChange={set('script')} /></div>
          {!idea && <div className="fld"><label>CTA (harakatga chaqiruv)</label><textarea rows={2} value={f.cta} onChange={set('cta')} /></div>}
          <div className="tgrid" style={{ gridTemplateColumns: idea ? '1fr' : '1fr 1fr' }}>
            <div className="fld"><label>{idea ? 'Havola (namuna video)' : 'Reference (namuna havolasi)'}</label><input value={idea ? f.link : f.ref} onChange={set(idea ? 'link' : 'ref')} placeholder="https://…" /></div>
            {!idea && <div className="fld"><label>E’lon qilingan post havolasi</label><input value={f.link} onChange={set('link')} placeholder="https://…" /></div>}
          </div>
          <datalist id="cpl">{people.map(p => <option key={p} value={p} />)}</datalist>
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button className="btn">{isNew ? 'Qo‘shish' : 'Saqlash'}</button>
            <button type="button" className="btn ghost" onClick={onClose}>Bekor qilish</button>
            <span style={{ flex: 1 }} />
            {!isNew && canDelete && <button type="button" className="btn ghost" onClick={() => window.confirm('O‘chirilsinmi?') && onDelete()}>🗑 O‘chirish</button>}
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- Oylik reja jadvali ---------- */
function PlanTable({ list, can, onOpen, onPatch }) {
  if (!list.length) return <div className="card pad empty"><span className="em">🎬</span><h3>Bu oyga kontent rejalanmagan</h3><p style={{ marginTop: 8 }}>{can ? '«+ Kontent qo‘shish» tugmasi bilan birinchisini qo‘shing.' : 'Kontentni jamoa a’zolari qo‘shadi.'}</p></div>;
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <table className="ctbl">
        <thead><tr><th>№</th><th>Sana</th><th>Maqsadi</th><th>Kontent turi</th><th>Video turi / format</th><th>Holati</th><th>Hook / video nomi</th><th>Mas’ul</th><th /></tr></thead>
        <tbody>
          {list.map((x, n) => (
            <tr key={x.id}>
              <td className="mu">{n + 1}</td>
              <td className="nw"><b>{fmtDate(x.day)}</b>{x.time ? ` · ${x.time}` : ''}<div className="mu" style={{ fontSize: 11.5 }}>{weekday(x.day)}</div></td>
              <td>{x.goal ? <span className={'cgoal g-' + goalCls(x.goal)}>{x.goal}</span> : <span className="mu">—</span>}</td>
              <td>{x.ctype || <span className="mu">—</span>}</td>
              <td>{x.vtype || <span className="mu">—</span>}{x.format && <div className="mu" style={{ fontSize: 11.5 }}>{x.format}</div>}</td>
              <td>{can ? <select className="g-st" value={x.status || 'Reja'} style={{ borderColor: STATUS_COLOR[x.status || 'Reja'] }} onChange={e => onPatch(x, { status: e.target.value })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
                : <span className="g-pill" style={{ background: STATUS_COLOR[x.status || 'Reja'] }}>{x.status || 'Reja'}</span>}</td>
              <td style={{ minWidth: 260, maxWidth: 420 }}><button className="g-title" onClick={() => onOpen(x)}>{x.title || x.hook || <span className="mu">(hook yozilmagan)</span>}</button>
                {x.title && x.hook && <div className="g-sub" style={{ maxWidth: 400 }}>{x.hook}</div>}</td>
              <td>{x.owner || <span className="mu">—</span>}</td>
              <td className="nw">{x.ref && <a href={x.ref} target="_blank" rel="noreferrer" title="Namuna">namuna ↗</a>}{x.ref && x.link ? ' · ' : ''}{x.link && <a href={x.link} target="_blank" rel="noreferrer" title="E’lon qilingan post"><b>post ↗</b></a>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Strategiya: maqsadlar bo'yicha reja va fakt ---------- */
function Strategy({ items, month, plan, scores, canEdit, onPlan }) {
  const s = strategy(items, month, plan), list = inMonth(items, month);
  const hasPlan = plan && Object.keys(plan).length > 0;
  return (
    <>
      <div className="card" style={{ overflowX: 'auto', marginBottom: 18 }}>
        <table className="ctbl">
          <thead><tr><th>Maqsad</th><th className="r">Diagnostika bali</th><th className="r">Reja, soni</th><th className="r">Reja ulushi</th><th className="r">Jadvalda</th><th className="r">E’lon qilingan</th><th className="r">Fakt ulushi</th><th className="r">Bajarilish</th></tr></thead>
          <tbody>
            {s.rows.map(r => (
              <tr key={r.key}>
                <td>{r.cls ? <span className={'cgoal g-' + r.cls}>{r.key}</span> : <span className="mu">{r.key}</span>}</td>
                <td className="r">{scores[r.key] != null ? <b style={{ color: scores[r.key] < 40 ? 'var(--red)' : scores[r.key] < 70 ? '#B87608' : 'var(--green)' }}>{String(scores[r.key]).replace('.', ',')}%</b> : <span className="mu">—</span>}</td>
                <td className="r">{canEdit && r.cls ? <input type="number" min="0" value={hasPlan ? r.plan : ''} placeholder={String(DEFAULT_PLAN[r.key] ?? 0)} onChange={e => onPlan(r.key, e.target.value)} style={{ width: 84, textAlign: 'right', fontWeight: 800 }} /> : <b>{r.plan}</b>}</td>
                <td className="r">{pct(r.planShare)}</td><td className="r">{r.scheduled}</td><td className="r"><b>{r.fact}</b></td><td className="r">{pct(r.factShare)}</td>
                <td className={'r pc ' + (r.done == null ? '' : r.done >= 1 ? 'ok' : r.done >= 0.7 ? 'mid' : 'low')}>{pct(r.done)}</td>
              </tr>
            ))}
            <tr className="tot"><td>Umumiy</td><td /><td className="r">{s.total.plan}</td><td className="r">{s.total.plan ? '100%' : '—'}</td><td className="r">{s.total.scheduled}</td><td className="r">{s.total.fact}</td><td className="r">{s.total.fact ? '100%' : '—'}</td><td className="r">{pct(s.total.done)}</td></tr>
          </tbody>
        </table>
      </div>
      {canEdit && !hasPlan && <div className="note">Bu oy uchun strategiya hali kiritilmagan. Sonlarni yozing yoki <button className="fh-link" style={{ color: 'var(--blue)', fontWeight: 800 }} onClick={() => onPlan(null, DEFAULT_PLAN)}>namunaviy nisbatni qo‘llang</button> (30 ta: Tanilish 15, Ishonch 7, Sotuv 8).</div>}
      <p style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 18 }}>«Diagnostika bali» — Dashboarddagi shu bosqichning joriy natijasi: bali past bosqichga ko‘proq kontent rejalash tavsiya etiladi. «Jadvalda» — shu oyga rejalangan, «E’lon qilingan» — holati «{DONE}» bo‘lgan kontent soni.</p>
      {list.length > 0 && (
        <div className="two" style={{ alignItems: 'start' }}>
          {[['ctype', 'Kontent turi bo‘yicha'], ['vtype', 'Video turi bo‘yicha']].map(([f, t]) => (
            <div key={f}><h3 style={{ margin: '0 0 10px' }}>{t}</h3>
              <div className="card"><table className="ctbl"><tbody>{countBy(list, f).map(([k, n]) => <tr key={k}><td>{k}</td><td className="r"><b>{n}</b></td><td className="r mu">{pct(n / list.length)}</td></tr>)}</tbody></table></div></div>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- G'oyalar banki ---------- */
function Ideas({ list, can, onOpen, onPlanIt }) {
  if (!list.length) return <div className="card pad empty"><span className="em">💡</span><h3>G‘oyalar banki bo‘sh</h3><p style={{ marginTop: 8 }}>Yoqqan videolar va g‘oyalarni shu yerga yig‘ing: hook, havola, ko‘rishlar soni. Keyin bir tugma bilan rejaga o‘tkazasiz.</p></div>;
  return (
    <div className="card" style={{ overflowX: 'auto' }}>
      <table className="ctbl">
        <thead><tr><th>Hook (3 soniya)</th><th>Kontent turi</th><th>Video turi</th><th className="r">Ko‘rishlar</th><th className="r">Komment</th><th className="r">Baho</th><th>Holati</th><th /></tr></thead>
        <tbody>{list.map(x => (
          <tr key={x.id}>
            <td style={{ minWidth: 260, maxWidth: 440 }}><button className="g-title" onClick={() => onOpen(x)}>{x.hook || x.script || <span className="mu">(yozilmagan)</span>}</button>
              {x.hook && x.script && <div className="g-sub" style={{ maxWidth: 420 }}>{x.script}</div>}</td>
            <td>{x.ctype || <span className="mu">—</span>}</td><td>{x.vtype || <span className="mu">—</span>}</td>
            <td className="r">{x.views != null ? String(Math.round(x.views)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '—'}</td><td className="r">{x.comments ?? '—'}</td><td className="r">{x.score ?? '—'}</td>
            <td>{x.status || 'Yangi'}</td>
            <td className="nw">{x.link && <a href={x.link} target="_blank" rel="noreferrer">havola ↗</a>}{' '}{can && x.status !== 'Rejaga olindi' && <button className="btn ghost sm" onClick={() => onPlanIt(x)} title="Shu g‘oya asosida rejaga kontent qo‘shish">→ Rejaga</button>}</td>
          </tr>))}</tbody>
      </table>
    </div>
  );
}

export default function ContentPage() {
  const { id } = useParams();
  const { diag, update, access, fullEdit } = useDiag();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  const [month, setMonth] = useState(monthKey());
  const [tab, setTab] = useState('plan');
  const [open, setOpen] = useState(null);
  const [flt, setFlt] = useState({ goal: '', status: '' });
  const can = !!access.edit;

  useEffect(() => { api.content(id).then(setItems).catch(e => setErr(e.message)); }, [id]);

  // Har bir maqsadga mos CJM blokining joriy bali (kontentni qayerga yo'naltirishni ko'rsatadi)
  const scores = useMemo(() => {
    const st = diag.cjm || {}, qs = questionsFor(diag, 'cjm'), out = {};
    GOALS.forEach(g => { const s = scoreOf(qs.filter(q => q.block.id === g.block), st.ans || {}); if (s.answered) out[g.key] = s.pct; });
    return out;
  }, [diag.cjm, diag.tier]); // eslint-disable-line react-hooks/exhaustive-deps
  const plans = ((diag.mkt || {}).content || {}).plan || {};
  const setPlan = (goal, v) => {
    const cur = goal === null ? { ...v } : { ...(plans[month] || {}), [goal]: Math.max(0, Math.round(Number(v)) || 0) };
    update({ mkt: { ...(diag.mkt || {}), content: { ...((diag.mkt || {}).content || {}), plan: { ...plans, [month]: cur } } } });
  };
  const people = useMemo(() => [...new Set([...(diag.members || []).map(m => m.name), ...(items || []).map(x => x.owner).filter(Boolean)])], [diag.members, items]);

  const run = async fn => { setErr(''); try { return await fn(); } catch (e) { setErr(e.message); return null; } };
  const body = f => ({ ...f, day: f.day || null, score: f.score === '' ? null : f.score, views: f.views === '' ? null : f.views, comments: f.comments === '' ? null : f.comments });
  const save = async f => {
    if (open.id) { const r = await run(() => api.patchContent(id, open.id, body(f))); if (r) setItems(l => l.map(x => (x.id === r.id ? r : x))); }
    else {
      const r = await run(() => api.addContent(id, body(f)));
      if (r) { setItems(l => [...l, r]); if (open.fromIdea) patch({ id: open.fromIdea }, { status: 'Rejaga olindi' }); if (r.kind === 'plan' && r.day) setMonth(r.day.slice(0, 7)); }
    }
    setOpen(null);
  };
  const patch = async (x, p) => { const r = await run(() => api.patchContent(id, x.id, p)); if (r) setItems(l => l.map(y => (y.id === r.id ? r : y))); };
  const remove = async () => { if (await run(() => api.removeContent(id, open.id).then(() => true))) setItems(l => l.filter(x => x.id !== open.id)); setOpen(null); };

  if (!items) return <section className="screen"><div className="wrap"><Err>{err}</Err>{!err && <div className="card pad empty">Yuklanmoqda…</div>}</div></section>;

  const monthList = inMonth(items, month).sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
  const shown = monthList.filter(x => (!flt.goal || x.goal === flt.goal) && (!flt.status || (x.status || 'Reja') === flt.status));
  const ideas = items.filter(x => x.kind === 'idea');
  const pipe = pipeline(monthList), s = strategy(items, month, plans[month]);

  return (
    <section className="screen"><div className="wrap wide">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 style={{ fontSize: 28, marginBottom: 4 }}>Kontent reja</h1>
          <p style={{ color: 'var(--muted)' }}>{monthName(month)}: rejada {s.total.plan || '—'} ta · jadvalda {monthList.length} ta · e’lon qilingan {s.total.fact} ta{s.total.done != null ? ` · bajarilish ${pct(s.total.done)}` : ''}</p>
        </div>
        <div className="cmonth no-print"><button onClick={() => setMonth(shiftMonth(month, -1))} title="Oldingi oy">‹</button><b>{monthName(month)}</b><button onClick={() => setMonth(shiftMonth(month, 1))} title="Keyingi oy">›</button></div>
        {can && tab !== 'ideas' && <button className="btn sm no-print" onClick={() => setOpen({ ...EMPTY, day: nextDay(items, month) })}>+ Kontent qo‘shish</button>}
        {can && tab === 'ideas' && <button className="btn sm no-print" onClick={() => setOpen({ ...EMPTY, kind: 'idea', status: 'Yangi' })}>+ G‘oya qo‘shish</button>}
        <button className="btn ghost sm no-print" onClick={() => window.print()}>🖨 Chop etish</button>
      </div>
      <Err>{err}</Err>

      {tab === 'plan' && monthList.length > 0 && (
        <div className="cpipe">{pipe.map(p => (
          <button key={p.status} className={flt.status === p.status ? 'on' : ''} onClick={() => setFlt({ ...flt, status: flt.status === p.status ? '' : p.status })} style={{ '--c': STATUS_COLOR[p.status] }}>
            <b>{p.n}</b><span>{p.status}</span></button>))}</div>
      )}

      <div className="filters no-print" style={{ alignItems: 'center' }}>
        <button className={tab === 'plan' ? 'on' : ''} onClick={() => setTab('plan')}>Oylik reja</button>
        <button className={tab === 'strategy' ? 'on' : ''} onClick={() => setTab('strategy')}>Strategiya</button>
        <button className={tab === 'ideas' ? 'on' : ''} onClick={() => setTab('ideas')}>G‘oyalar · {ideas.length}</button>
        {tab === 'plan' && <>
          <span style={{ flex: 1 }} />
          <select className="g-flt" value={flt.goal} onChange={e => setFlt({ ...flt, goal: e.target.value })}><option value="">Barcha maqsadlar</option>{GOALS.map(g => <option key={g.key}>{g.key}</option>)}</select>
        </>}
      </div>

      {tab === 'plan' && (shown.length || !monthList.length ? <PlanTable list={shown} can={can} onOpen={setOpen} onPatch={patch} /> : <div className="card pad empty">Bu filtr bo‘yicha kontent yo‘q.</div>)}
      {tab === 'strategy' && <Strategy items={items} month={month} plan={plans[month]} scores={scores} canEdit={fullEdit} onPlan={setPlan} />}
      {tab === 'ideas' && <Ideas list={ideas} can={can} onOpen={setOpen}
        onPlanIt={x => setOpen({ ...EMPTY, day: nextDay(items, month), goal: x.goal, ctype: x.ctype, vtype: x.vtype, hook: x.hook, script: x.script, ref: x.link, fromIdea: x.id })} />}

      {open && (can ? <ItemModal item={open} canDelete={fullEdit} people={people} onSave={save} onDelete={remove} onClose={() => setOpen(null)} />
        : <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(null); }}><div className="mo-box small"><div className="mo-head"><span className="mo-icon">🎬</span><h3>{open.title || 'Kontent'}</h3></div>
          <div style={{ padding: 18, overflow: 'auto', whiteSpace: 'pre-wrap' }}><b>Hook</b><p>{open.hook || '—'}</p><b>Ssenariy</b><p>{open.script || '—'}</p><b>CTA</b><p>{open.cta || '—'}</p>
            <button className="btn ghost" onClick={() => setOpen(null)}>Yopish</button></div></div></div>)}
    </div></section>
  );
}
