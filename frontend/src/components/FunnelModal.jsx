import React, { useState } from 'react';
import { STAGES, GROUP_NAME, DAYS_IN_MONTH, fmtMoney } from '../lib/funnel.js';

const PROFILE = [
  { key: 'students', label: 'Hozirgi faol mijozlar soni', hint: 'Tavsiya orqali keladiganlar shu sondan hisoblanadi' },
  { key: 'price', label: 'Oylik to‘lov / o‘rtacha chek, so‘m', hint: 'Qo‘shimcha tushumni hisoblash uchun' },
];

/* «✏️ Voronka raqamlari»: faqat HOZIRGI holat — amaldagi oylik raqamlar va kompaniya ko'rsatkichlari */
export default function FunnelModal({ cfg, onSave, onClose }) {
  const [vals, setVals] = useState(() => ({ ...cfg.vals }));
  const [labels, setLabels] = useState(() => ({ ...cfg.labels }));
  const [off, setOff] = useState(() => new Set(cfg.hidden || [])); // shu biznesda ishlatilmaydigan bosqichlar
  const [prof, setProf] = useState(() => Object.fromEntries(PROFILE.map(p => [p.key, cfg[p.key] || ''])));
  const [bud, setBud] = useState(() => ({ v: cfg.adBudgetRaw || '', period: cfg.adPeriod, cur: cfg.adCurrency, rate: cfg.usdRate }));
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };

  const monthly = num(bud.v) * (bud.period === 'day' ? DAYS_IN_MONTH : 1);
  const view = { adCurrency: bud.cur, usdRate: num(bud.rate) };

  function save(e) {
    e.preventDefault();
    const out = { vals: {}, labels: {}, hidden: [...off].filter(k => STAGES.some(s => s.key === k && !s.required)) };
    STAGES.forEach(s => { out.vals[s.key] = Math.round(num(vals[s.key])); out.labels[s.key] = String(labels[s.key] || '').trim(); });
    PROFILE.forEach(p => { out[p.key] = Math.round(num(prof[p.key])); });
    out.adBudget = num(bud.v); out.adPeriod = bud.period; out.adCurrency = bud.cur; out.usdRate = num(bud.rate);
    onSave(out);
  }

  return (
    <div className="mo" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="mo-box small" onSubmit={save}>
        <div className="mo-head">
          <span className="mo-icon">✏️</span>
          <div style={{ flex: 1 }}><h3>Hozirgi voronka raqamlari</h3>
            <div className="mo-sub">Kompaniyaning amaldagi oylik ko‘rsatkichlari. Maqsad «🎯 Maqsad» oynasida kiritiladi.</div></div>
          <button type="button" className="mo-x" onClick={onClose}>×</button>
        </div>
        <div className="mo-body">
          <div className="fn-row fn-head"><span>Bosqich nomi</span><span>Hozirgi qiymat</span></div>
          {STAGES.map((s, i) => {
            const on = !off.has(s.key) || s.required;
            return (
              <React.Fragment key={s.key}>
                {(i === 0 || STAGES[i - 1].group !== s.group) && <div className="fn-grp">{GROUP_NAME[s.group]}</div>}
                <div className={'fn-row' + (on ? '' : ' off')}>
                  <div className="fn-label">
                    <input type="checkbox" className="fn-on" checked={on} disabled={s.required} title={s.required ? 'Shartnoma — majburiy bosqich' : on ? 'Bu biznesda ishlatilmasin' : 'Bu biznesda ishlatilsin'}
                      onChange={e => { const n = new Set(off); e.target.checked ? n.delete(s.key) : n.add(s.key); setOff(n); }} />
                    <span>{s.icon}</span>
                    <input value={labels[s.key]} disabled={!on} onChange={e => setLabels({ ...labels, [s.key]: e.target.value })} placeholder={s.label} /></div>
                  <input type="number" min="0" step="1" disabled={!on} value={vals[s.key]} onChange={e => setVals({ ...vals, [s.key]: e.target.value })} />
                </div>
              </React.Fragment>
            );
          })}
          <p className="hint" style={{ margin: '2px 0 6px' }}>Belgini olib tashlasangiz, bosqich shu biznes voronkasidan chiqariladi (masalan, onlayn biznesda «Diagnostika / uchrashuv» bo‘lmasligi mumkin). Yangi bosqichlarni platforma admini «Voronka bosqichlari» sahifasida qo‘shadi.</p>
          <p className="hint" style={{ margin: '2px 0 14px' }}>«Shartnoma» — reklama voronkasidan kelgan yangi sotuvlar; «Qayta sotuv» — shu davrda qaytgan eski mijozlar; «Tavsiya orqali kelgan» — tavsiya bilan kelgan yangi mijozlar.
            Jami sotuv = shartnoma + qayta sotuv + tavsiya.</p>
          <div className="fn-row fn-head"><span>Kompaniya ko‘rsatkichlari</span><span /></div>
          {PROFILE.map(p => (
            <div className="fn-row" key={p.key}>
              <div className="fn-label col"><b>{p.label}</b><small>{p.hint}</small></div>
              <input type="number" min="0" step="1" value={prof[p.key]} placeholder="—" onChange={e => setProf({ ...prof, [p.key]: e.target.value })} />
            </div>
          ))}

          <div className="fn-row fn-head"><span>Reklama byudjeti</span><span /></div>
          <div className="fn-bud">
            <input type="number" min="0" step="any" value={bud.v} placeholder="—" onChange={e => setBud({ ...bud, v: e.target.value })} />
            <div className="tg-seg">
              <button type="button" className={bud.cur === 'UZS' ? 'on' : ''} onClick={() => setBud({ ...bud, cur: 'UZS' })}>so‘m</button>
              <button type="button" className={bud.cur === 'USD' ? 'on' : ''} onClick={() => setBud({ ...bud, cur: 'USD' })}>$</button>
            </div>
            <div className="tg-seg">
              <button type="button" className={bud.period === 'day' ? 'on' : ''} onClick={() => setBud({ ...bud, period: 'day' })}>kuniga</button>
              <button type="button" className={bud.period === 'month' ? 'on' : ''} onClick={() => setBud({ ...bud, period: 'month' })}>oyiga</button>
            </div>
          </div>
          <div className="fn-row" style={{ marginTop: 8 }}>
            <div className="fn-label col"><b>Dollar kursi, so‘m</b><small>So‘m ↔ dollar hisob-kitobi uchun</small></div>
            <input type="number" min="0" step="any" value={bud.rate} onChange={e => setBud({ ...bud, rate: e.target.value })} />
          </div>
          <p className="hint">{monthly > 0
            ? <>Oyiga: <b>{fmtMoney(monthly, view)}</b>{bud.period === 'day' ? ` — kunlik summa × ${DAYS_IN_MONTH} kun` : <> · kuniga ≈ {fmtMoney(monthly / DAYS_IN_MONTH, view, false)}</>}. Byudjet tavsiyasi shu summadan hisoblanadi.</>
            : 'Byudjet kiritilsa, «🎯 Maqsad» uchun talab etiladigan reklama byudjeti tavsiya qilinadi.'}</p>
        </div>
        <div className="mo-foot">
          <span style={{ flex: 1 }} />
          <button type="button" className="btn ghost sm" onClick={onClose}>Bekor qilish</button>
          <button className="btn sm">Saqlash</button>
        </div>
      </form>
    </div>
  );
}
