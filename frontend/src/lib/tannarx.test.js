import { describe, it, expect } from 'vitest';
import { calcTannarx, PRESETS, EMPTY, niceScale } from './tannarx.js';

describe('Tannarx va zararsizlik nuqtasi', () => {
  it('xizmat misoli (o‘quv markazi): asl kalkulyator bilan bir xil natija', () => {
    const r = calcTannarx(PRESETS.service);
    expect(r.monthlyFixedTotal).toBe(20450000);
    expect(r.onceTotal).toBe(34500000);
    expect(r.monthlyAmort).toBe(1437500);
    expect(r.fixedTotal).toBe(21887500);
    expect(r.totalCap).toBe(30);
    // Ingliz tili: 1 000 000 − 40% komissiya − 5% soliq
    expect(r.rows[0].variableCost).toBe(450000);
    expect(r.rows[0].margin).toBe(550000);
    expect(r.rows[0].fullTannarx).toBeCloseTo(450000 + 21887500 / 30);
    expect(r.totalMarginAtFullCap).toBe((550000 + 495000 + 385000) * 10);
    expect(r.profitAtFullCap).toBe(14300000 - 21887500); // to'liq sig'imda ham zarar
    expect(r.paybackMonths).toBe(Infinity);
    expect(Math.ceil(r.overallBreakeven)).toBe(46);       // 30 o'rin bor, 46 kerak
  });

  it('tovar misoli (suv zavodi): foyda va qoplanish muddati', () => {
    const r = calcTannarx(PRESETS.goods);
    expect(r.fixedTotal).toBe(34000000 + 216000000 / 24);
    expect(r.rows[0].margin).toBe(1500 - 600 - 75);
    expect(r.profitAtFullCap).toBeGreaterThan(0);
    expect(Math.ceil(r.paybackMonths)).toBe(Math.ceil(216000000 / r.profitAtFullCap));
    expect(r.overallBreakeven).toBeLessThan(r.totalCap);
  });

  it('ma’lumot yetarli bo‘lmasa — null; bo‘sh qatorlar hisobga olinmaydi', () => {
    expect(calcTannarx(EMPTY)).toBe(null);
    expect(calcTannarx({ fixed: [{ name: 'Ijara', val: 100 }], items: [{ name: '', price: '', cap: '' }], once: [], amort: 0, tax: 0 })).toBe(null);
    const r = calcTannarx({ fixed: [{ name: 'Ijara', val: 1000 }], items: [{ name: 'A', price: 100, cap: 20, mat: 50 }, { name: '', price: '', cap: '' }], once: [], amort: 0, tax: 0 });
    expect(r.rows.length).toBe(1);
    expect(r.overallBreakeven).toBe(20);
    expect(r.profitAtFullCap).toBe(0);
  });

  it('foyda ulushi manfiy bo‘lsa zararsizlik nuqtasi yo‘q', () => {
    const r = calcTannarx({ fixed: [{ val: 1000 }], items: [{ name: 'A', price: 100, cap: 10, mat: 150 }], once: [], amort: 12, tax: 0 });
    expect(r.overallBreakeven).toBe(Infinity);
    expect(r.rows[0].breakevenUnits).toBe(Infinity);
  });

  it('grafik shkalasi', () => {
    expect(niceScale(0, 46, 10)).toEqual({ min: 0, max: 50, step: 5 });
  });
});
