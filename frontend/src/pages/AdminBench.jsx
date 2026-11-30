import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { TopBar } from './Home.jsx';
import { RATE_KEYS, RATE_LABELS, normBench } from '../lib/funnel.js';
import { INDUSTRIES } from '../data/cjm.js';

const LV = [['past', 'Past'], ['ortacha', 'O‘rtacha'], ['yaxshi', 'Yaxshi (maqsad)'], ['ship', 'Ship (bundan yuqori — real emas)']];

/* Admin: soha bo'yicha konversiya jadvali (benchmarks) */
export default function AdminBench() {
  const [all, setAll] = useState(null);
  const [ind, setInd] = useState('oquv');
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState(null);
  const [sug, setSug] = useState(null);

  useEffect(() => { api.benchmarks().then(setAll).catch(e => setMsg({ err: true, text: e.message })); }, []);
  useEffect(() => { if (all) { setRows(normBench(all[ind] || all.universal)); setSug(null); setMsg(null); } }, [all, ind]);

  const set = (k, l, v) => setRows(r => ({ ...r, [k]: { ...r[k], [l]: v } }));
  async function save() {
    try {
      const body = {};
      RATE_KEYS.forEach(k => { body[k] = {}; LV.forEach(([l]) => { body[k][l] = parseFloat(String(rows[k][l]).replace(',', '.')); }); });
      await api.saveBenchmarks(ind, body);
      setAll(await api.benchmarks());
      setMsg({ text: '✓ Saqlandi. Yangi qiymatlar shu sohadagi barcha diagnostikalarga qo‘llanadi.' });
    } catch (e) { setMsg({ err: true, text: e.message }); }
  }
  async function suggest() {
    try { setSug(await api.suggestBenchmarks(ind)); } catch (e) { setMsg({ err: true, text: e.message }); }
  }
  function applySug() {
    setRows(r => {
      const out = { ...r };
      Object.entries(sug.suggestion).forEach(([k, s]) => { out[k] = { ...out[k], ortacha: s.ortacha, yaxshi: Math.max(s.yaxshi, s.ortacha) }; });
      return out;
    });
    setMsg({ text: 'Taklif jadvalga qo‘yildi. Tekshirib, «Saqlash» tugmasini bosing.' });
  }

  const saved = all && all[ind];
  return (
    <>
      <TopBar />
      <section className="screen"><div className="wrap">
        <h1 style={{ fontSize: 26, marginBottom: 6 }}>Soha konversiya jadvali</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 14 }}>Voronkaning har bir o‘tishi uchun 4 daraja (foizda). «🎯 Maqsad» hisobi va simulyatsiya shu jadvalga tayanadi.</p>
        <div className="note">Bu qiymatlar <b>taxminiy boshlang‘ich ko‘rsatkichlar</b> — O‘zbekiston bo‘yicha rasmiy statistika emas, bozordagi odatiy amaliyotga asoslangan.
          Haqiqiy mijozlar ma’lumoti to‘plangani sari aniqlashtirib boring.</div>

        <div className="card pad" style={{ marginTop: 14 }}>
          <div className="fld" style={{ maxWidth: 320, marginBottom: 16 }}>
            <label>Soha</label>
            <select value={ind} onChange={e => setInd(e.target.value)}>
              {INDUSTRIES.map(i => <option key={i.k} value={i.k}>{i.em} {i.n}{all && !all[i.k] ? ' — (universal qiymatlar)' : ''}</option>)}
            </select>
            {all && !saved && <div className="hint">Bu soha uchun alohida jadval yo‘q — «Universal» qiymatlari ishlatiladi. Saqlasangiz, alohida jadval yaratiladi.</div>}
          </div>

          {!rows ? <div className="empty">Yuklanmoqda…</div> : (
            <table className="bench">
              <thead><tr><th>O‘tish</th>{LV.map(([l, n]) => <th key={l}>{n}</th>)}</tr></thead>
              <tbody>
                {RATE_KEYS.map(k => (
                  <tr key={k}>
                    <td><b>{RATE_LABELS[k]}</b>{sug?.suggestion[k] && <div className="hint">haqiqiy ma’lumot ({sug.suggestion[k].n} ta): mediana {sug.suggestion[k].ortacha}%, 75-persentil {sug.suggestion[k].yaxshi}%</div>}</td>
                    {LV.map(([l]) => <td key={l}><span className="tg-pct"><input type="number" min="0" max="100" step="0.1" value={rows[k][l]} onChange={e => set(k, l, e.target.value)} />%</span></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {msg && <div className="note" style={msg.err ? { borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' } : { borderColor: 'var(--green)', background: 'var(--green-l)', color: '#0b7a50' }}>{msg.text}</div>}
          {sug && (
            <div className="note">
              {Object.keys(sug.suggestion).length === 0
                ? <>Bu sohada voronka raqamlari kiritilgan <b>{sug.count}</b> ta diagnostika bor. Taklif hisoblash uchun har bir o‘tish bo‘yicha kamida {sug.min} ta kerak.</>
                : <>Haqiqiy ma’lumotdan taklif tayyor ({sug.count} ta diagnostika): «O‘rtacha» = mediana, «Yaxshi» = 75-persentil.{' '}
                  <button className="btn sm" onClick={applySug}>Jadvalga qo‘yish</button> — saqlanmaguncha hech narsa o‘zgarmaydi.</>}
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <button className="btn" onClick={save} disabled={!rows}>Saqlash</button>
            <button className="btn ghost" onClick={suggest}>📊 Haqiqiy ma’lumotdan hisoblash</button>
          </div>
        </div>
      </div></section>
    </>
  );
}
