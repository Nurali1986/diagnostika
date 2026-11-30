import { describe, it, expect } from 'vitest';
import { calcModel, growRow, withIds, salesOf, periodLabels } from './fmodel.js';
import { calcTannarx } from './tannarx.js';

// Shablondagi misol (Moliyaviy model.xlsx): 4 mahsulot, o'zgaruvchan xarajat — narxdan foiz, daromaddan foiz xarajatlar 3+6+2+1%
const d = {
  fixed: [{ name: 'Ijara', val: 15e6 }, { name: 'Ish haqi', val: 20e6 }, { name: 'Dasturiy ta’minot', val: 1e6 }, { name: 'Ma’muriy', val: 10e6 }, { name: 'Boshqalar', val: 10e6 }],
  items: [
    { id: 'a', name: 'TOP CEO dasturi', price: 10e6, cap: 5, comm: 50 },
    { id: 'b', name: 'Tizimlashtirish kursi', price: 3e6, cap: 10, comm: 30 },
    { id: 'c', name: 'Konsultatsiya', price: 5e6, cap: 10, comm: 60 },
    { id: 'e', name: 'Korporativ trening', price: 30e6, cap: 2, comm: 30 },
  ],
  once: [{ name: 'Diagnostika', qty: 1, price: 24e6 }, { name: 'Marketing', qty: 1, price: 80e6 }, { name: 'Sotuv', qty: 1, price: 55e6 }, { name: 'Moliya', qty: 1, price: 15e6 }, { name: 'HR', qty: 1, price: 10e6 }],
  vpct: [{ name: 'Ish haqi fondi', pct: 3 }, { name: 'Marketing', pct: 6 }, { name: 'Favqulodda holat', pct: 2 }, { name: 'Boshqalar', pct: 1 }],
  tax: 0,
};
const m = { start: '2026-01', months: 36, profitTax: 12, investorShare: 30, sales: { a: [5, 6], b: [10, 10], c: [10, 10], e: [2, 5] } };

describe('Moliyaviy model', () => {
  const r = calcModel(d, m);
  it('1-oy shablon bilan bir xil', () => {
    const x = r.rows[0];
    expect(r.inv).toBe(184e6);
    expect(x.revenue).toBe(190e6);
    expect(x.variable).toBeCloseTo(104.8e6);
    expect(x.expenses).toBeCloseTo(160.8e6);
    expect(x.profit).toBeCloseTo(29.2e6);
    expect(x.tax).toBeCloseTo(3.504e6);
    expect(x.net).toBeCloseTo(25.696e6);
    expect(x.cum).toBeCloseTo(-158.304e6);
    expect(x.investor).toBeCloseTo(7.7088e6);
    expect(x.margin).toBeCloseTo(85.2e6);
  });
  it('2-oy va kumulyativ', () => {
    expect(r.rows[1].revenue).toBe(290e6);
    expect(r.rows[1].net).toBeCloseTo(74.976e6);
    expect(r.rows[1].cum).toBeCloseTo(-83.328e6);
  });
  it('rejasi yo‘q oylar — sig‘im bo‘yicha; qoplanish muddati; yillik yig‘indi', () => {
    expect(salesOf(m, d.items[0], 5)).toBe(5);
    // 3-oydan boshlab sig'im bo'yicha (1-oy bilan bir xil, sof foyda 25,696 mln): −83,3 → … → 6-oyda musbat
    expect(r.payback).toBe(6);
    expect(r.years.length).toBe(3);
    expect(r.years[0].months).toBe(12);
    expect(r.total.net).toBeCloseTo(r.years.reduce((s, y) => s + y.net, 0));
    expect(r.total.roi).toBeCloseTo((r.total.net - 184e6) / 184e6);
  });
  it('zarar oyida foyda solig‘i olinmaydi', () => {
    const z = calcModel({ ...d, fixed: [{ val: 500e6 }] }, m);
    expect(z.rows[0].tax).toBe(0);
    expect(z.rows[0].net).toBe(z.rows[0].profit);
    expect(z.payback).toBe(null);
  });
  it('zararsizlik nuqtasi: o‘zgarmas xarajat / marjinal daromad', () => {
    expect(r.breakeven.share).toBeCloseTo(r.total.fixed / r.total.margin);
    expect(r.breakeven.revenue).toBeCloseTo(r.total.revenue * r.breakeven.share);
  });
  it('Tannarx bilan bir xil o‘zgaruvchan xarajat (daromaddan foizlar ham kiradi)', () => {
    const t = calcTannarx(d);
    expect(t.rows[0].variableCost).toBeCloseTo(10e6 * (0.5 + 0.12));
    expect(t.rows[0].variableCost * 5).toBeCloseTo(calcModel(d, { sales: { a: [5], b: [0], c: [0], e: [0] }, months: 1 }).rows[0].variable);
  });
  it('yordamchilar', () => {
    expect(growRow(5, 20, 8, 5)).toEqual([5, 6, 7, 8, 8]);
    expect(growRow(10, 0, 0, 3)).toEqual([10, 10, 10]);
    expect(withIds({ items: [{ name: 'x' }] }).items[0].id).toBeTruthy();
    expect(periodLabels('2026-11', 3).map(p => [p.year, p.name])).toEqual([[2026, 'Noyabr'], [2026, 'Dekabr'], [2027, 'Yanvar']]);
  });
});
