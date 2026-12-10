import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { tierOf } from '../lib/tiers.js';
import { TopBar } from './Home.jsx';

const fmtPhone = p => { const d = String(p || '').replace(/\D/g, ''); return d.length === 12 ? `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}` : p || ''; };
const fmtDate = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };

/* Rahbar/admin: «Arizalar» — biznes egalarining konsultatsiya va tarif arizalari, sababi aniq ko'rsatiladi */
export default function AdminRequests() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.requests().then(setRows).catch(e => setErr(e.message)); }, []);
  const toggle = async r => {
    try { const n = await api.setRequestStatus(r.id, r.status === 'done' ? 'new' : 'done'); setRows(rows.map(x => (x.id === r.id ? { ...x, status: n.status } : x))); }
    catch (e) { setErr(e.message); }
  };
  const fresh = rows ? rows.filter(r => r.status === 'new').length : 0;
  return (
    <>
    <TopBar />
    <section className="screen"><div className="wrap">
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Arizalar {fresh > 0 && <span className="rq-badge">{fresh} ta yangi</span>}</h1>
      <p className="mu" style={{ marginBottom: 16 }}>Biznes egalari platformadan qoldirgan arizalar. Har birida ariza nima uchun tushgani yozilgan. Bog‘langaningizdan keyin «Bog‘lanildi» deb belgilang. Tarifni biznesning «💎 Tarif» sahifasida yoqasiz.</p>
      {err && <div className="note" style={{ borderColor: 'var(--red)', background: 'var(--red-l)', color: '#8A1422' }}>{err}</div>}
      {!rows ? <p className="mu">Yuklanmoqda…</p> : !rows.length ? <div className="card pad empty"><span className="em">✅</span><h3>Hozircha ariza yo‘q</h3></div> : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="tbl rq-tbl">
            <thead><tr><th>Sana</th><th>Ariza sababi</th><th>Biznes</th><th>Ism, telefon</th><th>Manzil</th><th>Izoh</th><th></th></tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className={r.status === 'done' ? 'done' : ''}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(r.created_at)}</td>
                  <td style={{ minWidth: 220 }}>{r.kind === 'consult'
                    ? (r.source === 'landing'
                      ? <><span className="rq-k l">🌐 Saytdan konsultatsiya</span><div className="rq-why">Bosh sahifadagi formadan: biznesini tizimlashtirish bo‘yicha mutaxassis bilan gaplashmoqchi{r.revenue ? <> · oylik aylanma: <b>{r.revenue}</b></> : ''}</div></>
                      : <><span className="rq-k c">📞 Konsultatsiyaga yozilish</span><div className="rq-why">Diagnostika natijalari va 30/60/90 kunlik rejani mutaxassis bilan ko‘rib chiqmoqchi</div></>)
                    : <><span className="rq-k t">💎 Tarifni o‘zgartirish</span><div className="rq-why"><b>{tierOf(r.from_tier)?.name || 'tarifsiz'}</b> → <b>{tierOf(r.tier)?.name || r.tier}</b> ({tierOf(r.tier)?.price}){tierOf(r.tier)?.consult ? ' — jonli konsultatsiya bilan' : ''}</div></>}</td>
                  <td>{r.diag_id ? <Link to={`/d/${r.diag_id}${r.kind === 'tier' ? '/tarif' : ''}`}>{r.diag_name || '—'}</Link> : (r.business || '—')}{r.kind === 'tier' && <div className="mu" style={{ fontSize: 11.5 }}>hozirgi tarif: {tierOf(r.cur_tier)?.name || 'tarifsiz'}{r.cur_tier === r.tier ? ' ✓ yoqilgan' : ''}</div>}</td>
                  <td><b>{r.name}</b><div><a href={`tel:+${String(r.phone).replace(/\D/g, '')}`}>{fmtPhone(r.phone)}</a></div></td>
                  <td>{r.address}</td>
                  <td style={{ maxWidth: 260 }}>{r.note}</td>
                  <td><button className={'btn sm' + (r.status === 'done' ? ' ghost' : '')} onClick={() => toggle(r)}>{r.status === 'done' ? '✓ Bog‘lanildi' : 'Bog‘lanildi'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div></section>
    </>
  );
}
