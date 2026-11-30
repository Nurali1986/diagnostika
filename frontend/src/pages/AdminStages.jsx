import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { TopBar } from './Home.jsx';
import { BUILTIN, CHAIN_GROUPS, GROUP_NAME, GENERIC_BENCH, DEFAULT_BENCH, ALL_STAGES, setStageRegistry } from '../lib/funnel.js';

const Err = ({ children }) => (children ? <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{children}</div> : null);
const GROUPS = ['tanilish', 'ishonch', 'sotuv', 'qayta', 'tavsiya'];
const LV = [['past', 'Past'], ['ortacha', 'O‘rtacha'], ['yaxshi', 'Yaxshi (maqsad)'], ['ship', 'Ship']];
const newKey = () => 'c_' + Math.random().toString(36).slice(2, 9);

// Joriy ro'yxatni tahrirlash uchun nusxa (ALL_STAGES — admin sozlamasi qo'llangan holat)
const fromRegistry = () => ALL_STAGES.map(s => ({
  key: s.key, group: s.group, label: s.label, icon: s.icon, hidden: !!s.hidden, custom: !!s.custom, required: !!s.required, kind: s.kind,
  val: s.val, bench: s.custom ? { ...GENERIC_BENCH, ...(s.bench || {}) } : undefined,
}));

/* Platforma admini: Dashboard voronkasidagi bosqichlar — yangi bosqich qo'shish, nomini o'zgartirish, yashirish, tartiblash.
   O'zgarish barcha bizneslarga qo'llanadi; har bir biznes «✏️ Voronka raqamlari» oynasida keraksiz bosqichni o'zi o'chirishi mumkin. */
export default function AdminStages() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [dirty, setDirty] = useState(false);
  const [open, setOpen] = useState(null);

  useEffect(() => { api.funnelStages().then(c => { setStageRegistry(c); setList(fromRegistry()); }).catch(e => setErr(e.message)); }, []);
  const change = next => { setList(next); setDirty(true); setMsg(''); };
  const set = (key, patch) => change(list.map(s => (s.key === key ? { ...s, ...patch } : s)));
  const move = (key, d) => {
    const g = list.find(s => s.key === key).group, same = list.filter(s => s.group === g && s.key !== 'shartnoma');
    const i = same.findIndex(s => s.key === key), j = i + d;
    if (j < 0 || j >= same.length) return;
    const order = [...same]; [order[i], order[j]] = [order[j], order[i]];
    const out = []; let k = 0;
    list.forEach(s => out.push(s.group === g && s.key !== 'shartnoma' ? order[k++] : s));
    change(out);
  };
  const add = g => {
    const s = { key: newKey(), group: g, label: '', icon: '⭐', hidden: false, custom: true, kind: 'chain', val: 0, bench: { ...GENERIC_BENCH } };
    const last = list.map(x => x.group).lastIndexOf(g), at = g === 'sotuv' ? list.findIndex(x => x.key === 'shartnoma') : last + 1;
    const next = [...list]; next.splice(at < 0 ? next.length : at, 0, s); change(next); setOpen(s.key);
  };
  const remove = s => { if (window.confirm(`«${s.label || 'Yangi bosqich'}» o‘chirilsinmi? Bizneslarda shu bosqichga kiritilgan raqamlar ishlatilmay qoladi.`)) change(list.filter(x => x.key !== s.key)); };
  const reset = () => { if (window.confirm('Barcha o‘zgarishlar bekor qilinib, asl 8 ta bosqich tiklansinmi? Qo‘shilgan bosqichlar o‘chadi.')) change(BUILTIN.map(b => ({ ...b, hidden: false }))); };

  async function save() {
    if (list.some(s => s.custom && !String(s.label || '').trim())) { setErr('Yangi bosqich nomini kiriting.'); return; }
    setErr('');
    try {
      const body = list.map(s => ({ key: s.key, label: s.label, icon: s.icon, hidden: s.hidden, ...(s.custom ? { custom: true, group: s.group, val: s.val, bench: s.bench } : {}) }));
      const saved = await api.saveFunnelStages(body);
      setStageRegistry(saved); setList(fromRegistry()); setDirty(false);
      setMsg('✓ Saqlandi. Yangi bosqichlar barcha bizneslar Dashboardida darhol ko‘rinadi (sahifani yangilang).');
    } catch (e) { setErr(e.message); }
  }

  return (
    <>
      <TopBar />
      <section className="screen"><div className="wrap pf">
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Voronka bosqichlari</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
          Dashboarddagi voronkaning bosqichlari. Har bir guruhga yangi bosqich qo‘shish (masalan, Tanilishga «Tashqi reklama», Ishonchga «Layk / ulashish»), nomini o‘zgartirish, tartiblash yoki yashirish mumkin.
          O‘zgarish barcha bizneslarga qo‘llanadi. Bitta biznesda keraksiz bosqichni (masalan, onlayn biznesda «Diagnostika / uchrashuv») shu biznesning «✏️ Voronka raqamlari» oynasida o‘chirish kifoya.
        </p>
        <Err>{err}</Err>
        {msg && <div className="note" style={{ borderColor: 'var(--green)', background: '#E9F9EF', color: '#14532d' }}>{msg}</div>}
        {!list ? <div className="card pad empty">Yuklanmoqda…</div> : (
          <>
            {GROUPS.map(g => {
              const items = list.filter(s => s.group === g), movable = items.filter(s => s.key !== 'shartnoma');
              return (
                <div className="card pad vs-g" key={g}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span className={'cgoal g-' + g} style={{ fontSize: 13 }}>{GROUP_NAME[g]}</span>
                    <span className="mu" style={{ fontSize: 12.5, flex: 1 }}>{CHAIN_GROUPS.includes(g) ? 'reklama voronkasi zanjiri — yuqoridan pastga' : 'mavjud mijozlar sonidan hisoblanadi'}</span>
                    {CHAIN_GROUPS.includes(g) && <button className="btn ghost sm" onClick={() => add(g)}>+ Bosqich qo‘shish</button>}
                  </div>
                  {items.map(s => {
                    const mi = movable.findIndex(x => x.key === s.key);
                    return (
                      <React.Fragment key={s.key}>
                        <div className={'vs-row' + (s.hidden ? ' off' : '')}>
                          <div className="vs-mv">
                            {s.key !== 'shartnoma' && <><button disabled={mi <= 0} onClick={() => move(s.key, -1)} title="Yuqoriga">▲</button><button disabled={mi >= movable.length - 1} onClick={() => move(s.key, 1)} title="Pastga">▼</button></>}
                          </div>
                          <input value={s.icon} onChange={e => set(s.key, { icon: e.target.value })} style={{ textAlign: 'center' }} title="Belgi (emoji)" />
                          <input value={s.label} placeholder={s.custom ? 'Bosqich nomi, masalan: Layk / ulashish' : BUILTIN.find(b => b.key === s.key)?.label} onChange={e => set(s.key, { label: e.target.value })} />
                          <label className="chk" title={s.required ? 'Shartnoma — jami sotuv shundan hisoblanadi, yashirib bo‘lmaydi' : ''}>
                            <input type="checkbox" checked={!s.hidden} disabled={s.required} onChange={e => set(s.key, { hidden: !e.target.checked })} /> {s.hidden ? 'Yashirin' : 'Faol'}
                          </label>
                          <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            {s.custom ? <>
                              <button className="btn ghost sm" onClick={() => setOpen(open === s.key ? null : s.key)} title="Soha konversiya darajalari">%</button>{' '}
                              <button className="btn ghost sm" onClick={() => remove(s)} title="O‘chirish">🗑</button>
                            </> : <span className="mu" style={{ fontSize: 12 }}>asosiy</span>}
                          </div>
                        </div>
                        {s.custom && open === s.key && (
                          <>
                            <div className="vs-bench">
                              {LV.map(([l, n]) => <label key={l}>{n}, %<input type="number" min="0" max="100" step="0.1" value={s.bench?.[l] ?? ''} onChange={e => set(s.key, { bench: { ...s.bench, [l]: e.target.value === '' ? '' : Number(e.target.value) } })} /></label>)}
                            </div>
                            <p className="mu" style={{ fontSize: 12.5, margin: '0 0 8px 94px' }}>Oldingi bosqichdan shu bosqichga o‘tish foizi: «Yaxshi» — maqsad hisoblanadigan daraja. Har bir soha uchun aniq qiymatlarni «⚙️ Soha konversiya jadvali»da kiritish mumkin.</p>
                          </>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              );
            })}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="btn" disabled={!dirty} onClick={save}>Saqlash</button>
              <button className="btn ghost" onClick={reset}>↺ Asl holatga qaytarish</button>
              {dirty && <span className="mu" style={{ fontSize: 13 }}>Saqlanmagan o‘zgarishlar bor.</span>}
            </div>
            <p className="mu" style={{ fontSize: 12.5, marginTop: 12 }}>
              Yangi bosqich diagnostika balini o‘z guruhidagi boshqa bosqichlardan oladi. «Shartnoma» har doim Sotuv guruhining oxirida turadi va yashirilmaydi — jami sotuv shundan hisoblanadi.
              Qayta sotuv va Tavsiya mavjud mijozlar sonidan hisoblangani uchun ularga yangi bosqich qo‘shilmaydi.
            </p>
          </>
        )}
      </div></section>
    </>
  );
}

export { DEFAULT_BENCH };
