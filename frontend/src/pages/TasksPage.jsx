import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useDiag } from './DiagLayout.jsx';
import { useAuth } from '../auth.jsx';
import { makeEngines, combinedStages, STAGE_META } from '../lib/report.js';
import { today, addDays, parse, fmtDay, daysBetween, fmtPct } from '../lib/ssp.js';
import { STATUSES, PROGRESS, STATUS_COLOR, RACI, workDays, isLate, summary, peopleOf, workload, kpi, weekly, ganttRange, byPriority } from '../lib/tasks.js';

const DW = 24; // Gantt'da bir kun kengligi, px
const WD = ['Y', 'D', 'S', 'C', 'P', 'J', 'S'];
const MON = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
const Err = ({ children }) => (children ? <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{children}</div> : null);
const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
const EMPTY = { title: '', dir: '', r: '', a: '', c: '', i: '', start_day: '', end_day: '', status: 'Reja', weight: 3, note: '', link: '' };
const P_WEIGHT = { P0: 5, P1: 4, P2: 3, P3: 2 };

/* ---------- Vazifa oynasi ---------- */
function TaskModal({ task, dirs, full, onSave, onDelete, onClose }) {
  const [f, setF] = useState({ ...EMPTY, ...task, start_day: task.start_day || '', end_day: task.end_day || '', weight: task.weight ?? '' });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const isNew = !task.id;
  // Bajaruvchi faqat status (Tayyor'dan tashqari), izoh va havolani o'zgartiradi
  const body = full ? { ...f, weight: f.weight === '' ? null : Number(f.weight), start_day: f.start_day || null, end_day: f.end_day || null } : { status: f.status, note: f.note, link: f.link };
  return (
    <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mo-box" role="dialog" aria-modal="true" style={{ width: 720 }}>
        <div className="mo-head"><span className="mo-icon">📋</span><div><h3>{isNew ? 'Yangi vazifa' : 'Vazifa'}</h3>
          {!full && <div className="mo-sub">Siz bajaruvchisiz: status, izoh va havolani o‘zgartira olasiz. «Tayyor»ni Project manager tasdiqlaydi.</div>}</div></div>
        <form className="pf" style={{ padding: 18, overflow: 'auto' }} onSubmit={e => { e.preventDefault(); if (!full || f.title.trim()) onSave(body); }}>
          <div className="fld"><label>Vazifa *</label><textarea rows={2} value={f.title} disabled={!full} onChange={set('title')} autoFocus={isNew} /></div>
          <div className="tgrid">
            {RACI.map(([k, n]) => <div className="fld" key={k}><label>{n}</label><input list="ppl" value={f[k]} disabled={!full} onChange={set(k)} /></div>)}
            <div className="fld"><label>Boshlanish</label><input type="date" value={f.start_day} disabled={!full} onChange={set('start_day')} /></div>
            <div className="fld"><label>Tugash (muddat)</label><input type="date" value={f.end_day} disabled={!full} onChange={set('end_day')} /></div>
            <div className="fld"><label>Status</label><select value={f.status} onChange={set('status')}>{STATUSES.filter(s => full || s !== 'Tayyor' || task.status === 'Tayyor').map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="fld"><label>Muhimlik (1–5)</label><select value={f.weight} disabled={!full} onChange={set('weight')}><option value="">—</option>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
            <div className="fld"><label>Yo‘nalish</label><select value={f.dir} disabled={!full} onChange={set('dir')}><option value="">—</option>{dirs.map(d => <option key={d.key} value={d.key}>{d.name}</option>)}</select></div>
            <div className="fld"><label>Ish kunlari</label><input value={workDays(f.start_day, f.end_day) || '—'} disabled /></div>
          </div>
          <div className="fld"><label>Natija havolasi (Google Sheets, hujjat va h.k.)</label><input value={f.link} onChange={set('link')} placeholder="https://…" /></div>
          <div className="fld"><label>Izoh</label><textarea rows={2} value={f.note} onChange={set('note')} /></div>
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button className="btn">{isNew ? 'Qo‘shish' : 'Saqlash'}</button>
            <button type="button" className="btn ghost" onClick={onClose}>Bekor qilish</button>
            <span style={{ flex: 1 }} />
            {!isNew && full && <button type="button" className="btn ghost" onClick={() => window.confirm('Vazifa o‘chirilsinmi?') && onDelete()}>🗑 O‘chirish</button>}
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- Jadval + Gantt ---------- */
function Gantt({ tasks, range, canOpen, onOpen, onStatus, dirName }) {
  const now = today(), off = d => daysBetween(range.from, d);
  const months = [];
  range.days.forEach(d => { const k = d.slice(0, 7), l = months[months.length - 1]; if (l && l.k === k) l.n++; else months.push({ k, n: 1 }); });
  const W = range.days.length * DW, nowX = now >= range.from && now <= range.to ? off(now) * DW + DW / 2 : null;
  return (
    <div className="card gantt-wrap">
      <table className="gantt">
        <thead>
          <tr>
            <th className="st g1" rowSpan={2}>№</th><th className="st g2" rowSpan={2}>Vazifa</th>
            <th rowSpan={2}>Bajaruvchi</th><th rowSpan={2}>Mas’ul</th><th rowSpan={2}>Muddat</th><th rowSpan={2}>Status</th><th rowSpan={2} title="Muhimlik">★</th>
            <th className="tl" style={{ width: W, minWidth: W }}><div className="tl-months">{months.map(m => <span key={m.k} style={{ width: m.n * DW }}>{m.n >= 3 ? `${MON[Number(m.k.slice(5)) - 1]} ${m.k.slice(0, 4)}` : ''}</span>)}</div></th>
          </tr>
          <tr><th className="tl" style={{ width: W, minWidth: W }}><div className="tl-days">{range.days.map(d => { const w = parse(d).getDay(); return <span key={d} className={(w === 0 || w === 6 ? 'off' : '') + (d === now ? ' now' : '')} style={{ width: DW }}>{Number(d.slice(8))}<small>{WD[w]}</small></span>; })}</div></th></tr>
        </thead>
        <tbody>
          {tasks.map((t, n) => {
            const late = isLate(t, now), s = t.start_day || t.end_day, e = t.end_day || t.start_day, open = canOpen(t);
            const x = s ? Math.max(0, off(s)) * DW : null, w = s ? Math.max(1, daysBetween(s < range.from ? range.from : s, e > range.to ? range.to : e) + 1) * DW : 0;
            return (
              <tr key={t.id} className={late ? 'late' : ''}>
                <td className="st g1">{n + 1}</td>
                <td className="st g2"><button className="g-title" onClick={() => onOpen(t)} title={t.title}>{t.title}</button>
                  <div className="g-sub">{t.dir ? dirName(t.dir) : ''}{t.link && <> · <a href={t.link} target="_blank" rel="noreferrer">natija ↗</a></>}{t.note ? ` · ${t.note}` : ''}</div></td>
                <td>{t.r || <span className="mu">—</span>}</td><td>{t.a || <span className="mu">—</span>}</td>
                <td className="nw">{t.end_day ? fmtDay(t.end_day) : <span className="mu">—</span>}{late && <div className="g-late">kechikkan</div>}</td>
                <td>{open ? <select className="g-st" value={t.status} style={{ borderColor: STATUS_COLOR[t.status] }} onChange={ev => onStatus(t, ev.target.value)}>
                  {STATUSES.filter(st => open === 'full' || st !== 'Tayyor' || t.status === 'Tayyor').map(st => <option key={st}>{st}</option>)}</select>
                  : <span className="g-pill" style={{ background: STATUS_COLOR[t.status] }}>{t.status}</span>}</td>
                <td>{t.weight || ''}</td>
                <td className="tl" style={{ width: W, minWidth: W }}>
                  <div className="tl-row" style={{ backgroundSize: `${DW * 7}px 100%` }}>
                    {nowX != null && <i className="tl-now" style={{ left: nowX }} />}
                    {x != null && <span className={'tl-bar' + (late ? ' late' : '')} style={{ left: x, width: w, background: STATUS_COLOR[t.status] }} title={`${t.title}\n${fmtDay(s)} – ${fmtDay(e)} · ${t.status}`}>
                      <i style={{ width: (PROGRESS[t.status] || 0) * 100 + '%' }} /></span>}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Dashboard ---------- */
function Board({ tasks, people, start }) {
  const s = summary(tasks), wl = workload(tasks, people), k = kpi(tasks, people), wk = weekly(tasks, start);
  const medals = ['🥇', '🥈', '🥉'];
  const top = [...tasks].filter(t => t.status !== 'Tayyor').sort(byPriority).slice(0, 8);
  return (
    <>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', marginBottom: 18 }}>
        <div className="kpi"><div className="lb">Jami vazifalar</div><div className="vl">{s.total}</div></div>
        <div className="kpi"><div className="lb">Tayyor</div><div className="vl" style={{ color: 'var(--green)' }}>{s.done}</div></div>
        <div className="kpi"><div className="lb">Jarayonda</div><div className="vl" style={{ color: '#B87608' }}>{s.doing + s.review}</div><div className="sb">shundan tekshiruvda: {s.review}</div></div>
        <div className="kpi"><div className="lb">Rejada</div><div className="vl">{s.plan}</div></div>
        <div className="kpi"><div className="lb">Muddati o‘tgan</div><div className="vl" style={{ color: s.late ? 'var(--red)' : 'inherit' }}>{s.late}</div></div>
        <div className="kpi"><div className="lb">Umumiy progress</div><div className="vl" style={{ color: 'var(--blue)' }}>{fmtPct(s.progress)}</div></div>
      </div>
      <div className="two" style={{ alignItems: 'start' }}>
        <div>
          <h3 style={{ margin: '0 0 10px' }}>Xodimlar holati (bajaruvchi bo‘yicha)</h3>
          <div className="card" style={{ overflowX: 'auto', marginBottom: 18 }}><table>
            <thead><tr><th>Xodim</th><th style={{ textAlign: 'right' }}>Berilgan</th><th style={{ textAlign: 'right' }}>Bajarilgan</th><th style={{ textAlign: 'right' }}>%</th><th style={{ textAlign: 'right' }}>Vaqtida</th><th style={{ textAlign: 'right' }}>Qolgan</th></tr></thead>
            <tbody>{k.length === 0 && <tr><td colSpan={6} style={{ color: 'var(--muted)', textAlign: 'center', padding: 18 }}>Bajaruvchi belgilangan vazifa yo‘q.</td></tr>}
              {k.map((r, i) => <tr key={r.name}><td>{medals[i] && r.done > 0 ? medals[i] + ' ' : ''}<b>{r.name}</b></td><td style={{ textAlign: 'right' }}>{r.given}</td><td style={{ textAlign: 'right' }}>{r.done}</td>
                <td style={{ textAlign: 'right', fontWeight: 800 }}>{fmtPct(r.pct)}</td><td style={{ textAlign: 'right' }}>{r.done ? fmtPct(r.onTimePct) : '—'}</td><td style={{ textAlign: 'right' }}>{r.left}</td></tr>)}</tbody>
          </table></div>
          <h3 style={{ margin: '0 0 10px' }}>Xodimlar yuklamasi (RACI)</h3>
          <div className="card" style={{ overflowX: 'auto', marginBottom: 18 }}><table>
            <thead><tr><th>Xodim</th>{RACI.map(([f, n]) => <th key={f} style={{ textAlign: 'right' }}>{n}</th>)}<th style={{ textAlign: 'right' }}>Jami</th></tr></thead>
            <tbody>{wl.map(r => <tr key={r.name}><td><b>{r.name}</b></td>{RACI.map(([f]) => <td key={f} style={{ textAlign: 'right' }}>{r[f] || ''}</td>)}<td style={{ textAlign: 'right', fontWeight: 800 }}>{r.total}</td></tr>)}</tbody>
          </table></div>
        </div>
        <div>
          <h3 style={{ margin: '0 0 10px' }}>Haftalik ko‘rsatkichlar</h3>
          <div className="card" style={{ overflowX: 'auto', marginBottom: 18 }}><table>
            <thead><tr><th>Hafta</th><th style={{ textAlign: 'right' }}>Muddati</th><th style={{ textAlign: 'right' }}>Tayyor</th><th style={{ textAlign: 'right' }}>Jarayonda</th><th style={{ textAlign: 'right' }}>O‘tgan</th><th style={{ textAlign: 'right' }}>Progress</th></tr></thead>
            <tbody>{wk.length === 0 && <tr><td colSpan={6} style={{ color: 'var(--muted)', textAlign: 'center', padding: 18 }}>Muddati belgilangan vazifa yo‘q.</td></tr>}
              {wk.map(w => <tr key={w.n} style={w.current ? { background: 'var(--blue-l)' } : undefined}><td><b>Hafta {w.n}</b>{w.current ? ' · shu hafta' : ''}<div style={{ color: 'var(--muted)', fontSize: 12 }}>{fmtDay(w.from)} – {fmtDay(w.to)}</div></td>
                <td style={{ textAlign: 'right' }}>{w.due}</td><td style={{ textAlign: 'right' }}>{w.done}</td><td style={{ textAlign: 'right' }}>{w.doing}</td><td style={{ textAlign: 'right', color: w.late ? 'var(--red)' : 'inherit' }}>{w.late}</td><td style={{ textAlign: 'right', fontWeight: 800 }}>{w.due ? fmtPct(w.progress) : '—'}</td></tr>)}</tbody>
          </table></div>
          <h3 style={{ margin: '0 0 10px' }}>Birinchi navbatdagi vazifalar</h3>
          <div className="card" style={{ overflowX: 'auto' }}><table>
            <thead><tr><th>Vazifa</th><th>Bajaruvchi</th><th>Muddat</th><th>★</th></tr></thead>
            <tbody>{top.length === 0 && <tr><td colSpan={4} style={{ color: 'var(--muted)', textAlign: 'center', padding: 18 }}>Ochiq vazifa yo‘q.</td></tr>}
              {top.map(t => <tr key={t.id}><td>{t.title}</td><td>{t.r || '—'}</td><td className="nw" style={{ color: isLate(t) ? 'var(--red)' : 'inherit' }}>{t.end_day ? fmtDay(t.end_day) : '—'}</td><td>{t.weight || ''}</td></tr>)}</tbody>
          </table></div>
        </div>
      </div>
    </>
  );
}

export default function TasksPage() {
  const { id } = useParams();
  const { diag, fullEdit, access } = useDiag();
  const { user } = useAuth();
  const [tasks, setTasks] = useState(null);
  const [dirs, setDirs] = useState([]);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('gantt');
  const [open, setOpen] = useState(null);
  const [flt, setFlt] = useState({ who: '', status: '', sort: 'tartib' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.tasks(id).then(setTasks).catch(e => setErr(e.message));
    api.directions().then(setDirs).catch(() => {});
  }, [id]);

  const members = (diag.members || []).map(m => m.name);
  const people = useMemo(() => peopleOf(tasks || [], [...members, ...((diag.pm || {}).people || [])]), [tasks, diag.members, diag.pm]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirName = k => dirs.find(d => d.key === k)?.name || k;
  // 'full' — hammasini o'zgartiradi; 'own' — o'zi bajaruvchi bo'lgan, hali tasdiqlanmagan vazifaning statusini
  const canOpen = t => (fullEdit ? 'full' : access.edit && same(t.r, user.name) && t.status !== 'Tayyor' ? 'own' : null);
  const run = async fn => { setErr(''); try { return await fn(); } catch (e) { setErr(e.message); return null; } };
  const replace = t => t && setTasks(list => list.map(x => (x.id === t.id ? t : x)));

  const save = async body => {
    if (open.id) replace(await run(() => api.patchTask(id, open.id, body)));
    else { const r = await run(() => api.addTasks(id, { ...body })); if (r) setTasks(r.tasks); }
    setOpen(null);
  };
  const remove = async () => { if (await run(() => api.removeTask(id, open.id).then(() => true))) setTasks(list => list.filter(x => x.id !== open.id)); setOpen(null); };
  const setStatus = async (t, status) => replace(await run(() => api.patchTask(id, t.id, { status })));

  // Diagnostikadagi 30/60/90 rejani vazifalarga aylantirish (takror bosilsa — faqat yangilari qo'shiladi)
  const fromRoadmap = async () => {
    const start = (diag.ssp || {}).start || (diag.contract || {}).date || today();
    if (!window.confirm(`30/60/90 rejadagi vazifalar ${fmtDay(start)} sanasidan boshlab loyiha jadvaliga qo‘shilsinmi?\n\nAvval qo‘shilganlari takrorlanmaydi. Bajaruvchilarni keyin o‘zingiz belgilaysiz.`)) return;
    setBusy(true);
    const E = makeEngines(diag), st = combinedStages(E), pm = (diag.members || []).find(m => m.role === 'pm')?.name || '';
    const list = st.flatMap((arr, i) => arr.map(x => {
      const from = STAGE_META[i].from, end = Math.min(STAGE_META[i].to, from + (x.sub.dy || 14));
      return { title: E.cjm.taskText(x.sub), a: pm, start_day: addDays(start, from), end_day: addDays(start, end), weight: P_WEIGHT[x.pr] || 3,
        note: `Natija: ${x.sub.dl || '—'}. KPI: ${x.sub.kpi || '—'}`.slice(0, 990), src: `${x.kind}:${x.block.id}:${x.sub.s}`.slice(0, 80) };
    }));
    if (!list.length) { setErr('30/60/90 rejada vazifa yo‘q — avval diagnostikani to‘ldiring.'); setBusy(false); return; }
    const r = await run(() => api.addTasks(id, { tasks: list }));
    if (r) { setTasks(r.tasks); window.alert(r.added ? `${r.added} ta vazifa qo‘shildi.` : 'Yangi vazifa yo‘q — hammasi avval qo‘shilgan.'); }
    setBusy(false);
  };

  if (!tasks) return <section className="screen"><div className="wrap"><Err>{err}</Err>{!err && <div className="card pad empty">Yuklanmoqda…</div>}</div></section>;

  let list = tasks.filter(t => (!flt.who || same(t.r, flt.who)) && (!flt.status || (flt.status === 'late' ? isLate(t) : t.status === flt.status)));
  if (flt.sort === 'muddat') list = [...list].sort((a, b) => String(a.end_day || '9999').localeCompare(String(b.end_day || '9999')));
  if (flt.sort === 'muhimlik') list = [...list].sort(byPriority);
  const range = ganttRange(list.length ? list : tasks);
  const s = summary(tasks);

  return (
    <section className="screen"><div className="wrap wide">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 style={{ fontSize: 28, marginBottom: 4 }}>Loyiha boshqaruvi</h1>
          <p style={{ color: 'var(--muted)' }}>{s.total} ta vazifa · tayyor {s.done} · muddati o‘tgan {s.late} · umumiy progress {fmtPct(s.progress)}</p>
        </div>
        {fullEdit && <button className="btn ghost sm no-print" disabled={busy} onClick={fromRoadmap} title="Diagnostika natijasidagi 30/60/90 reja vazifalarini qo‘shadi">⤵ 30/60/90 rejadan qo‘shish</button>}
        {fullEdit && <button className="btn sm no-print" onClick={() => setOpen({ ...EMPTY, start_day: today(), end_day: addDays(today(), 7), a: (diag.members || []).find(m => m.role === 'pm')?.name || '' })}>+ Yangi vazifa</button>}
      </div>
      <Err>{err}</Err>
      <datalist id="ppl">{people.map(p => <option key={p} value={p} />)}</datalist>

      <div className="filters no-print" style={{ alignItems: 'center' }}>
        <button className={tab === 'gantt' ? 'on' : ''} onClick={() => setTab('gantt')}>Kunlik Gantt</button>
        <button className={tab === 'board' ? 'on' : ''} onClick={() => setTab('board')}>Dashboard</button>
        {tab === 'gantt' && <>
          <span style={{ flex: 1 }} />
          <select className="g-flt" value={flt.who} onChange={e => setFlt({ ...flt, who: e.target.value })}><option value="">Barcha bajaruvchilar</option>{people.map(p => <option key={p}>{p}</option>)}</select>
          <select className="g-flt" value={flt.status} onChange={e => setFlt({ ...flt, status: e.target.value })}><option value="">Barcha statuslar</option>{STATUSES.map(x => <option key={x}>{x}</option>)}<option value="late">Muddati o‘tgan</option></select>
          <select className="g-flt" value={flt.sort} onChange={e => setFlt({ ...flt, sort: e.target.value })}><option value="tartib">Tartib bo‘yicha</option><option value="muddat">Muddat bo‘yicha</option><option value="muhimlik">Birinchilik bo‘yicha</option></select>
        </>}
      </div>

      {tasks.length === 0 ? (
        <div className="card pad empty"><span className="em">📋</span><h3>Hali vazifa yo‘q</h3>
          <p style={{ margin: '8px 0 0' }}>{fullEdit ? '«+ Yangi vazifa» bilan qo‘lda qo‘shing yoki «30/60/90 rejadan qo‘shish» bilan diagnostika natijasidagi vazifalarni yuklang.' : 'Vazifalarni Project manager qo‘shadi va taqsimlaydi.'}</p></div>
      ) : tab === 'board' ? <Board tasks={tasks} people={people} start={range.from} />
        : list.length === 0 ? <div className="card pad empty">Bu filtr bo‘yicha vazifa yo‘q.</div>
          : <Gantt tasks={list} range={range} canOpen={canOpen} onOpen={t => canOpen(t) && setOpen(t)} onStatus={setStatus} dirName={dirName} />}
      {tab === 'gantt' && tasks.length > 0 && (
        <div className="g-legend no-print">{STATUSES.map(x => <span key={x}><i style={{ background: STATUS_COLOR[x] }} />{x} · {Math.round(PROGRESS[x] * 100)}%</span>)}<span><i className="late" />Muddati o‘tgan</span><span><i className="nowl" />Bugun</span></div>
      )}

      {open && <TaskModal task={open} dirs={dirs} full={!!fullEdit} onSave={save} onDelete={remove} onClose={() => setOpen(null)} />}
    </div></section>
  );
}
