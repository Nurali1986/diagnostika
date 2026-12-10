import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { scoreOf } from '../lib/model.js';
import { tierQuestions, tierOf } from '../lib/tiers.js';
import { indFor } from '../lib/setup.js';
import { useOverridesOnce, RegisterForm, LoginForm, AuthModal } from '../auth.jsx';
import Logo from '../components/Logo.jsx';
import '../styles/landing.css';

/* Ochiq bepul diagnostika — ro'yxatdan o'tmasdan (Ekspress tarif savollari: CJM 20 + EJM 15).
   Javoblar brauzerda saqlanadi; «Natijani ko'rish» bosilganda ro'yxatdan o'tiladi va javoblar yangi biznesga yoziladi. */

const KEY = 'tm_free_diag';
const IND = 'oquv'; // hozircha faqat o'quv markazlari
const OPTS = [['HA', 'Ha', 'ok'], ['QISMAN', 'Qisman', 'mid'], ["YO'Q", 'Yo‘q', 'no'], ['BILMAYMAN', 'Bilmayman', 'na']];
const KINDS = [['cjm', 'CJM — mijoz yo‘li', 'Mijoz reklamani ko‘rgandan to shartnoma, qayta sotuv va tavsiyagacha'], ['ejm', 'EJM — xodim yo‘li', 'Xodimni topish, o‘qitish, ushlab qolish va natijaga olib chiqish']];

const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return { cjm: v?.cjm || {}, ejm: v?.ejm || {} }; } catch { return { cjm: {}, ejm: {} }; } };
const pctTxt = p => String(Math.round(p)).replace('.', ',') + '%';
const level = p => (p >= 75 ? ['Yaxshi', 'good'] : p >= 50 ? ['O‘rtacha', 'mid'] : ['Xavfli', 'bad']);

function Ring({ pct, label }) {
  const r = 34, c = 2 * Math.PI * r, empty = pct == null, [lv, cls] = empty ? ['Javob yo‘q', 'none'] : level(pct);
  return (
    <div className={'fd-ring ' + cls}>
      <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r={r} className="bg" /><circle cx="40" cy="40" r={r} className="fg" strokeDasharray={`${c * (pct || 0) / 100} ${c}`} /></svg>
      <div><b>{empty ? '—' : pctTxt(pct)}</b><small>{label}</small><i>{lv}</i></div>
    </div>
  );
}

export default function PublicAudit() {
  const [ready, setReady] = useState(null);
  const [ans, setAns] = useState(load);
  const [modal, setModal] = useState(null); // null | 'result' | 'login'

  useEffect(() => {
    document.title = 'Bepul biznes diagnostika — Tizim Markaz';
    api.publicOverrides().catch(() => []).then(list => setReady(list || []));
  }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(ans)); }, [ans]);
  if (ready) useOverridesOnce(ready); // admin o'zgarishlari — savollar ro'yxati qurilishidan oldin

  const qs = useMemo(() => (ready ? {
    cjm: tierQuestions('cjm', indFor('cjm', IND), 'free'),
    ejm: tierQuestions('ejm', indFor('ejm', IND), 'free'),
  } : null), [ready]);

  if (!qs) return <div className="ld"><div className="ld-wrap" style={{ padding: 60, textAlign: 'center' }}>Yuklanmoqda…</div></div>;

  const total = qs.cjm.length + qs.ejm.length;
  const sc = { cjm: scoreOf(qs.cjm, ans.cjm), ejm: scoreOf(qs.ejm, ans.ejm) };
  const done = sc.cjm.answered + sc.ejm.answered, left = total - done;
  const setA = (kind, q, v) => setAns(a => {
    const cur = { ...a[kind] };
    if (cur[q.id]?.v === v) delete cur[q.id]; else cur[q.id] = { v };
    return { ...a, [kind]: cur };
  });
  const groups = kind => {
    const out = [];
    qs[kind].forEach(q => { let g = out.find(x => x.block.id === q.block.id); if (!g) out.push(g = { block: q.block, items: [] }); g.items.push(q); });
    return out;
  };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const nextEmpty = () => { for (const k of ['cjm', 'ejm']) { const q = qs[k].find(x => !ans[k][x.id]?.v); if (q) return go('q-' + q.id); } };

  // Ro'yxatdan o'tgach: javoblar yangi biznesga yoziladi va Dashboardga o'tiladi
  const saveTo = async r => {
    const st = kind => ({ ind: indFor(kind, IND), curBlock: 'B01' });
    await api.patch(r.firstDiag, { set: { cjm: st('cjm'), ejm: st('ejm') }, ans: { cjm: ans.cjm, ejm: ans.ejm } });
    localStorage.removeItem(KEY);
    window.location.href = `/d/${r.firstDiag}`;
  };
  const t = tierOf('free');
  let n = 0;

  return (
    <div className="ld fd">
      <header className="ld-nav"><div className="ld-wrap">
        <Logo />
        <nav><Link to="/">Bosh sahifa</Link></nav>
        <div className="ld-nav-a">
          <button className="ld-link" onClick={() => setModal('login')}>Kirish</button>
          <button className="ld-btn" disabled={!done} onClick={() => setModal('result')}>Natijani ko‘rish</button>
        </div>
      </div></header>

      <section className="fd-hero"><div className="ld-wrap">
        <span className="ld-chip">Bepul · ro‘yxatdan o‘tmasdan</span>
        <h1>Biznes <em>diagnostika</em></h1>
        <p>O‘quv markazingizning mijoz yo‘li (CJM) va xodim yo‘li (EJM) bo‘yicha eng muhim {total} ta savol. Javoblaringiz asosida platforma muammolar, o‘sishni to‘xtatayotgan bottleneck va 30/60/90 kunlik yechimni tayyorlaydi.</p>
        <div className="fd-tags"><span>2 ta xarita</span><span>{total} ta savol</span><span>{t.cjm} CJM + {t.ejm} EJM</span><span>10–15 daqiqa</span></div>
      </div></section>

      <div className="ld-wrap fd-grid">
        <aside className="fd-side">
          <div className="fd-card fd-score">
            <h4>Jonli natija</h4>
            <div className="fd-rings"><Ring pct={sc.cjm.answered ? sc.cjm.pct : null} label="CJM" /><Ring pct={sc.ejm.answered ? sc.ejm.pct : null} label="EJM" /></div>
            <div className="fd-prog"><i style={{ width: (done / total * 100) + '%' }} /></div>
            <small>{done} / {total} ta savolga javob berildi</small>
            <button className="ld-btn" disabled={!done} onClick={() => setModal('result')}>Natijani ko‘rish →</button>
          </div>
          <div className="fd-card">
            <h4>Bo‘limlar</h4>
            {KINDS.map(([k, name]) => (
              <div key={k} className="fd-nav">
                <button className="fd-nav-h" onClick={() => go('k-' + k)}>{name}</button>
                {groups(k).map(g => {
                  const a = g.items.filter(q => ans[k][q.id]?.v).length;
                  return <button key={g.block.id} className={a === g.items.length ? 'ok' : ''} onClick={() => go('b-' + k + g.block.id)}><span>{g.block.name}</span><i>{a}/{g.items.length}</i></button>;
                })}
              </div>
            ))}
          </div>
        </aside>

        <main className="fd-main">
          <div className="fd-card fd-how">
            <h3>Qanday to‘ldiriladi</h3>
            <ol>
              <li>Har bir savolga biznesingizning <b>hozirgi, haqiqiy</b> holati bo‘yicha javob bering — ideal holat bo‘yicha emas.</li>
              <li><b>Ha</b> — to‘liq bajariladi, <b>Qisman</b> — ba’zan yoki chala, <b>Yo‘q</b> — bajarilmaydi, <b>Bilmayman</b> — aniq ma’lumot yo‘q.</li>
              <li>Javoblar shu brauzerda saqlanib boradi — sahifani yopsangiz ham yo‘qolmaydi.</li>
              <li>Tugatgach <b>«Natijani ko‘rish»</b> tugmasini bosing — ro‘yxatdan o‘tasiz va to‘liq natija ochiladi.</li>
            </ol>
          </div>

          {KINDS.map(([k, name, desc]) => (
            <section key={k} id={'k-' + k} className="fd-kind">
              <div className={'fd-kind-h ' + k}><div><b>{name}</b><small>{desc}</small></div><span>{sc[k].answered} / {qs[k].length}</span></div>
              {groups(k).map(g => (
                <div className="fd-card fd-block" key={g.block.id} id={'b-' + k + g.block.id}>
                  <h3><span>{g.block.em}</span>{g.block.name}<i>{g.items.filter(q => ans[k][q.id]?.v).length} / {g.items.length}</i></h3>
                  {g.items.map(q => {
                    const v = ans[k][q.id]?.v; n++;
                    return (
                      <div className={'fd-q' + (v ? ' done' : '')} key={q.id} id={'q-' + q.id}>
                        <span className="fd-n">{n}</span>
                        <div className="fd-t">{q.text}{q.why && <small>{q.why}</small>}</div>
                        <div className="fd-a">{OPTS.map(([val, lb, c]) => (
                          <button key={val} className={v === val ? 'on ' + c : ''} onClick={() => setA(k, q, val)}>{lb}</button>
                        ))}</div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </section>
          ))}

          <div className="fd-card fd-end">
            {left > 0
              ? <><b>Yana {left} ta savol qoldi.</b><span>Barcha savollarga javob bersangiz, natija aniqroq bo‘ladi.</span><div><button className="ld-btn ghost" onClick={nextEmpty}>Javobsiz savolga o‘tish</button> <button className="ld-btn" disabled={!done} onClick={() => setModal('result')}>Natijani ko‘rish →</button></div></>
              : <><b>🎉 Barcha savollarga javob berdingiz!</b><span>Natija, muammolar va 30/60/90 kunlik yechim tayyor.</span><div><button className="ld-btn big" onClick={() => setModal('result')}>Natijani ko‘rish →</button></div></>}
          </div>
        </main>
      </div>

      {/* Telefonda — pastda doimiy panel */}
      <div className="fd-mbar">
        <div><b>{done} / {total}</b><small>CJM {sc.cjm.answered ? pctTxt(sc.cjm.pct) : '—'} · EJM {sc.ejm.answered ? pctTxt(sc.ejm.pct) : '—'}</small><div className="fd-prog"><i style={{ width: (done / total * 100) + '%' }} /></div></div>
        <button className="ld-btn" disabled={!done} onClick={() => setModal('result')}>Natijani ko‘rish</button>
      </div>

      {modal === 'result' && (
        <AuthModal onClose={() => setModal(null)}>
          <div className="fd-teaser">
            <Ring pct={sc.cjm.answered ? sc.cjm.pct : null} label="CJM" /><Ring pct={sc.ejm.answered ? sc.ejm.pct : null} label="EJM" />
            {left > 0 && <p>{left} ta savol javobsiz qoldi — ularni keyin platformada ham to‘ldirishingiz mumkin.</p>}
          </div>
          <RegisterForm bare onRegistered={saveTo} title="Natijangiz tayyor!"
            lead="To‘liq natijani — muammolar ro‘yxati, bottleneck va 30/60/90 kunlik yechimni ko‘rish uchun ro‘yxatdan o‘ting. Javoblaringiz hisobingizga saqlanadi."
            submitLabel="Ro‘yxatdan o‘tish va natijani ko‘rish" onLogin={() => setModal('login')} />
        </AuthModal>
      )}
      {modal === 'login' && (
        <AuthModal onClose={() => setModal(null)}>
          <LoginForm bare onDone={() => { window.location.href = '/bizneslar'; }}
            alt={<p className="auth-alt">Hisobingiz yo‘qmi? <button type="button" onClick={() => setModal('result')}>Ro‘yxatdan o‘ting</button></p>} />
        </AuthModal>
      )}
    </div>
  );
}
