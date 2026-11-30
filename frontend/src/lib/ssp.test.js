import { describe, it, expect } from 'vitest';
import { periods, addMonths, ramp, buildSsp, withAuto, sumFact, pctOf, dayPlan, planToDate, targetOf } from './ssp.js';

describe('SSP jadvali', () => {
  it('davrlar: har biri bir oy, 7 kunlik haftalar', () => {
    const p = periods('2026-06-01', 3);
    expect(p.map(x => [x.from, x.to, x.days.length])).toEqual([['2026-06-01', '2026-06-30', 30], ['2026-07-01', '2026-07-31', 31], ['2026-08-01', '2026-08-31', 31]]);
    expect(p[0].weeks.map(w => w.length)).toEqual([7, 7, 7, 7, 2]);
    expect(p[0].name).toBe('iyun');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    const q = periods('2026-11-12', 2);
    expect([q[0].from, q[0].to, q[1].from]).toEqual(['2026-11-12', '2026-12-11', '2026-12-12']);
  });

  it('reja hozirgi sondan maqsadga teng qadamlar bilan boradi', () => {
    expect(ramp(40, 76, 3)).toEqual([52, 64, 76]);
    expect(ramp(10, 10, 2)).toEqual([10, 10]);
  });

  const diag = { cjm: {}, ejm: {}, funnel: { vals: { xabardorlik: 90000, kliklar: 6000, qiziqish: 1300, murojaat: 460, diagnostika: 103, shartnoma: 40, qayta: 1, tavsiya: 5 }, students: 400, price: 1000000, adBudget: 5000000,
    target: { goal: 84, level: 'yaxshi', locks: {}, rates: {}, confirmed: true, months: 3 } } };

  it('maqsaddan 3 oylik jadval tuziladi: oxirgi oy = maqsad', () => {
    const { cfg, T } = targetOf(diag, {});
    const s = buildSsp(cfg, T, '2026-06-01', 3);
    const row = k => s.rows.find(r => r.key === k);
    expect(row('shartnoma').plan[2]).toBe(Math.round(T.values.shartnoma));
    expect(row('jami').plan[2]).toBe(row('shartnoma').plan[2] + row('qayta').plan[2] + row('tavsiya').plan[2]);
    expect(Math.abs(row('jami').plan[2] - 84)).toBeLessThanOrEqual(2); // yaxlitlash
    expect(row('shartnoma').plan[0]).toBeGreaterThan(40);
    expect(row('shartnoma').plan[0]).toBeLessThan(row('shartnoma').plan[2]);
    expect(row('daromad').plan[2]).toBe(row('jami').plan[2] * 1000000);
    expect(row('foyda').plan[0]).toBe(row('daromad').plan[0] - row('xarajat').plan[0]);
    expect(s.rows.map(r => r.dept).filter((d, i, a) => a.indexOf(d) === i)).toEqual(['Marketing', 'Sotuv', 'Moliya']);
  });

  it('fakt yig‘indisi, avtomatik qatorlar va bajarilish foizi', () => {
    const { cfg, T } = targetOf(diag, {});
    const s = buildSsp(cfg, T, '2026-06-01', 3);
    const p = periods(s.start, s.months)[0];
    const facts = withAuto(s.rows, { shartnoma: { '2026-06-01': 2, '2026-06-02': 1 }, qayta: { '2026-06-02': 1 }, daromad: { '2026-06-01': 3000000 }, xarajat: { '2026-06-01': 1000000 } });
    expect(sumFact(facts, 'shartnoma', p.days)).toBe(3);
    expect(facts.jami).toEqual({ '2026-06-01': 2, '2026-06-02': 2 });
    expect(facts.foyda['2026-06-01']).toBe(2000000);
    expect(pctOf(3, 12)).toBe(0.25);
    expect(pctOf(3, 0)).toBe(null);
    const row = s.rows.find(r => r.key === 'shartnoma');
    expect(dayPlan(row, p)).toBeCloseTo(row.plan[0] / 30);
    expect(planToDate(row, p, '2026-06-15')).toBeCloseTo(row.plan[0] / 2);
    expect(planToDate(row, p, '2026-05-01')).toBe(0);
  });
});
