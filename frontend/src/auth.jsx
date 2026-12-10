import Landing from './pages/Landing.jsx';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';
import { DATA, resetQuestions } from './lib/model.js';
import { applyOverrides, applyServicePrices } from './lib/overrides.js';
import { setStageRegistry } from './lib/funnel.js';
import Logo from './components/Logo.jsx';
import { useNavigate } from 'react-router-dom';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export const ROLE_NAME = { ega: 'Biznes egasi', admin: 'Platforma admini', rahbar: 'Rahbar', yordamchi: 'Rahbar yordamchisi', pm: 'Project manager', pm_yordamchi: 'PM yordamchisi', shogird: 'Shogird', xodim: 'Xodim (rolsiz)' };
// Barcha bizneslarni ko'radigan rollar; qolganlari faqat o'ziga biriktirilganlarini ko'radi
export const SEES_ALL = ['admin', 'rahbar', 'yordamchi'];
export const MEMBER_NAME = { pm: 'Project manager', pm_yordamchi: 'PM yordamchisi', shogird: 'Shogird', kuzatuvchi: 'Kuzatuvchi (faqat ko‘rish)', egasi: 'Biznes egasi' };

// Admin kiritgan savol o'zgarishlari sahifa ochilganda bir marta qo'llanadi
let overridesApplied = false;
export function useOverridesOnce(list) {
  if (list && !overridesApplied) { overridesApplied = true; applyOverrides(DATA, list); resetQuestions(); }
}

function Shell({ children }) {
  return (
    <>
      <header><div className="wrap hd"><Logo /></div></header>
      <section className="screen"><div className="wrap" style={{ maxWidth: 460 }}>{children}</div></section>
    </>
  );
}
const Err = ({ children }) => (children ? <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{children}</div> : null);

export function LoginForm({ setup, onDone, alt, bare }) {
  const [f, setF] = useState({ login: '', name: '', password: '', password2: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    if (setup && f.password !== f.password2) { setErr('Parollar bir xil emas.'); return; }
    setBusy(true); setErr('');
    try { onDone(await (setup ? api.setup({ login: f.login, name: f.name, password: f.password }) : api.login({ login: f.login, password: f.password }))); }
    catch (e2) { setErr(e2.message); setBusy(false); }
  }
  const Box = bare ? React.Fragment : Shell;
  return (
    <Box>
      <form className="card pad" onSubmit={submit}>
        <h2 style={{ marginBottom: 6 }}>{setup ? 'Platformani sozlash' : 'Tizimga kirish'}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 13.5, marginBottom: 16 }}>
          {setup ? 'Birinchi hisob — platforma admini. Keyin shu hisob orqali rahbar va xodimlar uchun login yaratasiz.' : 'Telefon raqamingiz (yoki login) va parolingizni kiriting.'}
        </p>
        <div className="fld"><label>{setup ? 'Login' : 'Telefon raqami yoki login'}</label><input value={f.login} onChange={set('login')} autoFocus autoComplete="username" /></div>
        {setup && <div className="fld"><label>Ism-familiya</label><input value={f.name} onChange={set('name')} autoComplete="name" /></div>}
        <div className="fld"><label>Parol{setup ? ' (kamida 8 belgi)' : ''}</label><input type="password" value={f.password} onChange={set('password')} autoComplete={setup ? 'new-password' : 'current-password'} /></div>
        {setup && <div className="fld"><label>Parolni takrorlang</label><input type="password" value={f.password2} onChange={set('password2')} autoComplete="new-password" /></div>}
        <Err>{err}</Err>
        <button className="btn" disabled={busy} style={{ marginTop: 6, width: '100%' }}>{setup ? 'Admin hisobini yaratish' : 'Kirish'}</button>
        {alt}
      </form>
    </Box>
  );
}

/* Kirish va ro'yxatdan o'tish (biznes egalari o'zi ro'yxatdan o'tadi) */
function OwnerEntry() {
  // Mehmon: bosh sahifa (landing). #royxat — ro'yxatdan o'tish, #kirish yoki boshqa sahifa manzili — kirish
  const initial = () => (window.location.hash === '#royxat' ? 'reg' : window.location.hash === '#kirish' || window.location.pathname !== '/' ? 'login' : 'landing');
  const [mode, setModeState] = useState(initial);
  const setMode = m => { setModeState(m); const p = window.location.pathname; window.history.pushState(null, '', p !== '/' ? p : m === 'reg' ? '/#royxat' : m === 'login' ? '/#kirish' : '/'); };
  useEffect(() => { const back = () => setModeState(initial()); window.addEventListener('popstate', back); return () => window.removeEventListener('popstate', back); }, []);
  const navigate = useNavigate();
  const onHome = window.location.pathname === '/';
  // Bosh sahifadan kirilganda — bizneslar ro'yxatiga; boshqa sahifa manzilida — o'sha sahifaning o'zi
  const login = bare => <LoginForm bare={bare} onDone={() => { if (onHome) window.location.href = '/bizneslar'; else window.location.reload(); }} alt={<p className="auth-alt">Hisobingiz yo‘qmi? <button type="button" onClick={() => setMode('reg')}>Ro‘yxatdan o‘ting — ekspress diagnostika bepul</button></p>} />;
  // Boshqa sahifa manzili (masalan, /d/...) ochilganda — oddiy kirish sahifasi
  if (!onHome) return mode === 'reg' ? <RegisterForm onLogin={() => setMode('login')} /> : login(false);
  // Bosh sahifada kirish va ro'yxatdan o'tish — landing ustida modal oyna
  return (
    <>
      <Landing onRegister={() => navigate('/diagnostika')} onLogin={() => setMode('login')} />
      {mode !== 'landing' && (
        <AuthModal onClose={() => setMode('landing')}>
          {mode === 'login' ? login(true) : <RegisterForm bare onLogin={() => setMode('login')} />}
        </AuthModal>
      )}
    </>
  );
}

export function AuthModal({ onClose, children }) {
  useEffect(() => {
    const esc = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="auth-modal" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="auth-modal-box" role="dialog" aria-modal="true">
        <button type="button" className="auth-modal-x" onClick={onClose} aria-label="Yopish">×</button>
        <div className="auth-modal-logo"><Logo /></div>
        {children}
      </div>
    </div>
  );
}

export function RegisterForm({ onLogin, bare, onRegistered, title, lead, submitLabel }) {
  const [f, setF] = useState({ name: '', phone: '+998 ', business: '', password: '', password2: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    if (f.password !== f.password2) { setErr('Parollar bir xil emas.'); return; }
    setBusy(true); setErr('');
    try {
      const r = await api.register({ name: f.name, phone: f.phone, business: f.business, password: f.password });
      if (onRegistered) await onRegistered(r); else window.location.href = `/d/${r.firstDiag}/profil`;
    }
    catch (e2) { setErr(e2.message); setBusy(false); }
  }
  const Box = bare ? React.Fragment : Shell;
  return (
    <Box>
      <form className="card pad" onSubmit={submit}>
        <h2 style={{ marginBottom: 6 }}>{title || 'Biznesingizni diagnostika qiling'}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 13.5, marginBottom: 16 }}>{lead || 'Ro‘yxatdan o‘ting va 35 ta eng muhim savolga javob berib, biznesingiz holatini bepul bilib oling: qayerda mijoz yo‘qotayotganingiz va nima qilish kerakligi.'}</p>
        <div className="fld"><label>Ismingiz</label><input value={f.name} onChange={set('name')} autoFocus autoComplete="name" /></div>
        <div className="fld"><label>Telefon raqamingiz</label><input value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="+998 90 123 45 67" /></div>
        <div className="fld"><label>Biznesingiz nomi</label><input value={f.business} onChange={set('business')} placeholder="Masalan: Alfa o‘quv markazi" /></div>
        <div className="fld"><label>Parol (kamida 8 belgi)</label><input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" /></div>
        <div className="fld"><label>Parolni takrorlang</label><input type="password" value={f.password2} onChange={set('password2')} autoComplete="new-password" /></div>
        <Err>{err}</Err>
        <button className="btn" disabled={busy} style={{ marginTop: 6, width: '100%' }}>{submitLabel || 'Ro‘yxatdan o‘tish'}</button>
        {onLogin && <p className="auth-alt">Hisobingiz bormi? <button type="button" onClick={onLogin}>Kirish</button></p>}
      </form>
    </Box>
  );
}

export function PasswordForm({ forced, onDone, onCancel }) {
  const [f, setF] = useState({ current: '', password: '', password2: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    if (f.password !== f.password2) { setErr('Yangi parollar bir xil emas.'); return; }
    setBusy(true); setErr('');
    try { await api.password({ current: f.current, password: f.password }); onDone(); }
    catch (e2) { setErr(e2.message); setBusy(false); }
  }
  return (
    <form className="card pad" onSubmit={submit}>
      <h2 style={{ marginBottom: 6 }}>{forced ? 'Yangi parol o‘rnating' : 'Parolni almashtirish'}</h2>
      {forced && <p style={{ color: 'var(--muted)', fontSize: 13.5, marginBottom: 16 }}>Sizga vaqtinchalik parol berilgan. Davom etish uchun o‘zingizning parolingizni o‘rnating.</p>}
      <div className="fld"><label>{forced ? 'Vaqtinchalik parol' : 'Joriy parol'}</label><input type="password" value={f.current} onChange={set('current')} autoFocus autoComplete="current-password" /></div>
      <div className="fld"><label>Yangi parol (kamida 8 belgi)</label><input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" /></div>
      <div className="fld"><label>Yangi parolni takrorlang</label><input type="password" value={f.password2} onChange={set('password2')} autoComplete="new-password" /></div>
      <Err>{err}</Err>
      <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
        <button className="btn" disabled={busy} style={{ flex: 1 }}>Saqlash</button>
        {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Bekor qilish</button>}
      </div>
    </form>
  );
}

/* Kirish darvozasi: foydalanuvchi aniqlanmaguncha ichki sahifalar chizilmaydi */
export function AuthGate({ children }) {
  const [st, setSt] = useState({ loading: true });

  const load = async () => {
    try {
      const me = await api.me();
      let overrides = null;
      if (me.user && !me.user.mustChange) {
        overrides = await api.overrides().catch(() => []);
        applyServicePrices(DATA, await api.servicePrices().catch(() => ({}))); // standart narxlar
        setStageRegistry(await api.funnelStages().catch(() => [])); // voronka bosqichlari (admin sozlamasi)
      }
      setSt({ loading: false, ...me, overrides });
    } catch (e) { setSt({ loading: false, error: e.message }); }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const lost = () => setSt(s => (s.user ? { loading: false, user: null, setup: false } : s));
    window.addEventListener('auth-lost', lost);
    return () => window.removeEventListener('auth-lost', lost);
  }, []);

  if (st.loading) return <div className="wrap"><div className="card pad empty" style={{ marginTop: 30 }}>Yuklanmoqda…</div></div>;
  if (st.error) return <Shell><div className="card pad empty"><span className="em">⚠️</span>Serverga ulanib bo‘lmadi: {st.error}<div style={{ marginTop: 14 }}><button className="btn" onClick={load}>Qayta urinish</button></div></div></Shell>;
  // Kirgandan keyin sahifa to'liq qayta yuklanadi — savollar (admin o'zgarishlari bilan) toza holatdan quriladi
  if (!st.user) return st.setup ? <LoginForm setup onDone={() => window.location.reload()} /> : <OwnerEntry />;
  if (st.user.mustChange) return <Shell><PasswordForm forced onDone={() => window.location.reload()} /></Shell>;

  useOverridesOnce(st.overrides || []);
  const logout = async () => { try { await api.logout(); } catch { /* baribir chiqamiz */ } window.location.href = '/'; };
  const u = st.user;
  const value = { user: u, canCreate: st.canCreate, logout, isFull: u.role === 'admin' || u.role === 'rahbar', isAdmin: u.role === 'admin' };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

/* Sarlavhadagi foydalanuvchi menyusi */
export function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState(false);
  return (
    <div className="umenu no-print">
      <button className="umenu-b" onClick={() => setOpen(!open)} title={ROLE_NAME[user.role]}>
        <i>{(user.name || '?').trim().charAt(0).toUpperCase()}</i><span>{user.name}</span>
      </button>
      {open && (
        <div className="umenu-p" onMouseLeave={() => setOpen(false)}>
          <div className="umenu-h"><b>{user.name}</b><small>{ROLE_NAME[user.role]} · {user.login}</small></div>
          <button onClick={() => { setPw(true); setOpen(false); }}>🔑 Parolni almashtirish</button>
          <button onClick={logout}>↩ Chiqish</button>
        </div>
      )}
      {pw && (
        <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) setPw(false); }}>
          <div style={{ width: 'min(440px, 94vw)' }}><PasswordForm onDone={() => { setPw(false); window.alert('Parol almashtirildi.'); }} onCancel={() => setPw(false)} /></div>
        </div>
      )}
    </div>
  );
}
