import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
import Logo from '../components/Logo.jsx';
import { getQuestions, getBlocks, scoreOf } from '../lib/model.js';
import { diffDiag } from '../lib/sync.js';
import { UserMenu, useOverridesOnce, MEMBER_NAME } from '../auth.jsx';
import Sidebar from './Sidebar.jsx';
import { questionsFor } from '../lib/tiers.js';

import { setStageRegistry } from '../lib/funnel.js';

const DiagCtx = createContext(null);
export const useDiag = () => useContext(DiagCtx);

const SAVE_TXT = { saved: '✓ Saqlandi', dirty: '… Saqlanmoqda', saving: '… Saqlanmoqda', error: '⚠ Saqlanmadi — qayta urinilmoqda', local: '👁 Faqat ko‘rish' };
const NO_ACCESS = { view: true, edit: false, team: null, money: false, moneyEdit: false, share: false, del: false, blocks: null };

// Voronka dinamikasi (o'lcham o'zgarishi + oqib tushayotgan sharikchalar) — shu brauzer uchun eslab qolinadi
function useMotion() {
  const [motion, setMotionState] = useState(() => { try { return localStorage.getItem('funnelMotion') !== 'off'; } catch { return true; } });
  const setMotion = v => { setMotionState(v); try { localStorage.setItem('funnelMotion', v ? 'on' : 'off'); } catch { /* yo'q */ } };
  return [motion, setMotion];
}
const MotionSwitch = ({ motion, setMotion }) => (
  <label className="motion-sw" title="ON — voronkalar natijaga qarab kattalashadi/kichrayadi va mijozlar oqimi (sharikchalar) ko‘rinadi. OFF — ikkala voronka bir xil kattalikda, harakatsiz.">
    <span>Dinamika</span>
    <input type="checkbox" checked={motion} onChange={e => setMotion(e.target.checked)} />
    <i /><b>{motion ? 'ON' : 'OFF'}</b>
  </label>
);
const tab = ({ isActive }) => (isActive ? 'on' : '');

// Diagnostika ballari (o'sish progressi uchun kunlik surat)
export function scoreSnapshot(diag) {
  const out = { blocks: {} };
  let sum = 0, n = 0;
  ['cjm', 'ejm'].forEach(kind => {
    const st = diag[kind] || {}, ans = st.ans || {}, qs = questionsFor(diag, kind);
    const s = scoreOf(qs, ans);
    out[kind] = s.answered ? s.pct : null;
    if (s.answered) { sum += s.pct; n++; }
    out.blocks[kind] = {};
    getBlocks(kind, st.ind).forEach(b => {
      const bs = scoreOf(qs.filter(q => q.block.id === b.id), ans);
      if (bs.answered) out.blocks[kind][b.id] = bs.pct;
    });
  });
  out.overall = n ? Math.round(sum / n * 10) / 10 : null;
  return out;
}

export default function DiagLayout() {
  const { id } = useParams();
  const [diag, setDiag] = useState(null);
  const [err, setErr] = useState('');
  const [benchAll, setBenchAll] = useState({}); // soha konversiya jadvali; yuklanmasa standart qiymatlar ishlatiladi
  const [saveState, setSaveState] = useState('saved');
  const [motion, setMotion] = useMotion();
  const [mobOpen, setMobOpen] = useState(false); // kichik ekranda chap menyu (ustidan chiqadi)
  // Katta ekranda chap menyu ☰ tugmasi bilan ochilib-yopiladi; holat shu brauzerda eslab qolinadi
  const [sideShown, setSideShown] = useState(() => { try { return localStorage.getItem('sbarShown') !== 'off'; } catch { return true; } });
  const toggleSide = () => {
    if (window.matchMedia('(max-width: 900px)').matches) { setMobOpen(o => !o); return; }
    setSideShown(v => { try { localStorage.setItem('sbarShown', v ? 'off' : 'on'); } catch { /* yo'q */ } return !v; });
  };
  const cur = useRef(null);     // joriy (lokal) holat
  const synced = useRef(null);  // serverga yetib borgan oxirgi holat
  const timer = useRef(null);
  const saving = useRef(false);
  const lastSnap = useRef('');

  useEffect(() => {
    setDiag(null); setErr(''); cur.current = synced.current = null;
    api.get(id).then(d => { cur.current = synced.current = d; setDiag(d); }).catch(e => setErr(e.message));
    api.benchmarks().then(setBenchAll).catch(e => console.error(e));
  }, [id]);

  const flush = useCallback(async () => {
    clearTimeout(timer.current); timer.current = null;
    if (saving.current || !cur.current) return; // tugagach o'zi qayta chaqiradi
    const sent = cur.current;
    const body = diffDiag(synced.current, sent); // faqat o'zgargan qismlar yuboriladi
    if (!body) { setSaveState('saved'); return; }
    saving.current = true;
    setSaveState('saving');
    let failed = false;
    try {
      await api.patch(id, body);
      synced.current = sent;
    } catch (e) {
      failed = true;
      console.error(e);
    }
    saving.current = false;
    const more = !!diffDiag(synced.current, cur.current);
    setSaveState(failed ? 'error' : more ? 'dirty' : 'saved');
    if (more && !timer.current) timer.current = setTimeout(flush, failed ? 3000 : 0);
  }, [id]);

  // Lokal holatni darhol yangilaydi, serverga esa kechiktirib (debounce) yuboradi.
  // O'zgartirish huquqi bo'lmasa — faqat ekranda (masalan, simulyatsiya), serverga yozilmaydi.
  const update = useCallback((patch, opts = {}) => {
    if (!cur.current) return;
    cur.current = { ...cur.current, ...patch };
    setDiag(cur.current);
    if (!cur.current.access?.edit) return;
    setSaveState(s => (s === 'error' ? s : 'dirty'));
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, opts.immediate ? 0 : 600);
  }, [flush]);

  useEffect(() => {
    const warn = e => {
      if (cur.current?.access?.edit && (saving.current || diffDiag(synced.current, cur.current))) { flush(); e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', warn);
    return () => { window.removeEventListener('beforeunload', warn); flush(); };
  }, [flush]);

  // O'sish progressi: javoblar o'zgarganda bugungi ball surati yangilanadi
  const ansKey = diag ? JSON.stringify([diag.cjm?.ans, diag.ejm?.ans, diag.cjm?.ind]) : '';
  useEffect(() => {
    if (!diag || !diag.access?.edit) return;
    const t = setTimeout(() => {
      const snap = scoreSnapshot(cur.current);
      const json = JSON.stringify(snap);
      if (snap.overall === null || json === lastSnap.current) return;
      lastSnap.current = json;
      api.snapshot(id, snap).catch(() => { lastSnap.current = ''; });
    }, 4000);
    return () => clearTimeout(t);
  }, [ansKey, id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function rename() {
    const name = window.prompt('Biznes nomi:', diag.name);
    if (name === null || !name.trim() || name.trim() === diag.name) return;
    try {
      await api.patch(id, { name: name.trim() });
      cur.current = { ...cur.current, name: name.trim() }; synced.current = { ...synced.current, name: name.trim() };
      setDiag(cur.current);
    } catch (e) { window.alert(e.message); }
  }

  if (err) return (
    <>
      <header><div className="wrap hd"><Logo /><span style={{ flex: 1 }} /><UserMenu /></div></header>
      <div className="wrap"><div className="card pad empty" style={{ marginTop: 30 }}>
        <span className="em">⚠️</span>{err}<div style={{ marginTop: 14 }}><Link className="btn" to="/bizneslar">← Bizneslar ro‘yxati</Link></div>
      </div></div>
    </>
  );
  if (!diag) return <div className="wrap"><div className="card pad empty" style={{ marginTop: 30 }}>Yuklanmoqda…</div></div>;

  const access = diag.access || NO_ACCESS;
  const fullEdit = access.edit && !access.blocks; // profil, yo'nalish, voronka va h.k. ni o'zgartira oladi
  const prog = kind => {
    const st = diag[kind] || {};
    const qs = questionsFor(diag, kind), ans = st.ans || {};
    const n = qs.filter(q => ans[q.id]?.v).length;
    return `${n}/${qs.length}`;
  };
  const setMembers = members => { cur.current = { ...cur.current, members }; synced.current = { ...synced.current, members }; setDiag(cur.current); };
  const setShareToken = share_token => { cur.current = { ...cur.current, share_token }; synced.current = { ...synced.current, share_token }; setDiag(cur.current); };

  return (
    <DiagCtx.Provider value={{ diag, update, benchAll, motion, access, fullEdit, share: false, setMembers, setShareToken }}>
      <header className="no-print">
        <div className="wrap wide hd diag-hd">
          <button className={'sb-burger' + (sideShown ? ' on' : '')} onClick={toggleSide} aria-label="Menyu" aria-expanded={sideShown} title={sideShown ? 'Menyuni yopish' : 'Menyuni ochish'}>☰</button>
          <Logo />
          <button className="diag-name" onClick={fullEdit ? rename : undefined} title={fullEdit ? 'Nomini o‘zgartirish' : diag.name} style={fullEdit ? undefined : { cursor: 'default' }}>
            {diag.name} {fullEdit && <span>✎</span>}
          </button>
          {MEMBER_NAME[access.role] && <span className="role-tag">{MEMBER_NAME[access.role]}</span>}
          <nav className="nav tabs hd-dash"><NavLink to={`/d/${id}`} end className={tab}>📊 Dashboard</NavLink></nav>
          <MotionSwitch motion={motion} setMotion={setMotion} />
          <span className={'save-state ' + (access.edit ? saveState : 'dirty')}>{SAVE_TXT[access.edit ? saveState : 'local']}</span>
          <UserMenu />
        </div>
      </header>
      <div className="shell">
        <Sidebar prog={prog} shown={sideShown} mobOpen={mobOpen} onNavigate={() => setMobOpen(false)} />
        {mobOpen && <div className="sb-shade no-print" onClick={() => setMobOpen(false)} />}
        <div className="shell-main"><Outlet /></div>
      </div>
    </DiagCtx.Provider>
  );
}

/* Biznes egasi uchun havola (/s/:token): login siz, faqat Dashboard simulyatsiyasi va o'sish progressi.
   Egasining o'zgarishlari faqat uning ekranida — serverga hech narsa yozilmaydi. */
export function ShareLayout() {
  const { token } = useParams();
  const [st, setSt] = useState(null);
  const [diag, setDiag] = useState(null);
  const [err, setErr] = useState('');
  const [motion, setMotion] = useMotion();

  useEffect(() => {
    api.shared(token).then(r => { setStageRegistry(r.stages || []); setSt(r); setDiag({ ...r.diag, access: NO_ACCESS }); }).catch(e => setErr(e.message));
  }, [token]);
  const update = useCallback(patch => setDiag(d => ({ ...d, ...patch })), []);

  if (err) return (
    <>
      <header><div className="wrap hd"><span className="logo"><b>Tizim<span>Markaz</span></b></span></div></header>
      <div className="wrap"><div className="card pad empty" style={{ marginTop: 30 }}><span className="em">🔒</span>{err}</div></div>
    </>
  );
  if (!diag) return <div className="wrap"><div className="card pad empty" style={{ marginTop: 30 }}>Yuklanmoqda…</div></div>;
  useOverridesOnce(st.overrides);

  return (
    <DiagCtx.Provider value={{ diag, update, benchAll: st.benchmarks, motion, access: NO_ACCESS, fullEdit: false, share: true, snapshots: st.snapshots, work: st.work || [] }}>
      <header className="no-print">
        <div className="wrap wide hd diag-hd">
          <span className="logo"><b>Tizim<span>Markaz</span></b></span>
          <span className="diag-name" style={{ cursor: 'default' }}>{diag.name}</span>
          <nav className="nav tabs">
            <NavLink to={`/s/${token}`} end className={tab}>📊 Dashboard</NavLink>
            <NavLink to={`/s/${token}/progress`} className={tab}>📈 O‘sish progressi</NavLink>
          </nav>
          <MotionSwitch motion={motion} setMotion={setMotion} />
        </div>
      </header>
      <Outlet />
    </DiagCtx.Provider>
  );
}
