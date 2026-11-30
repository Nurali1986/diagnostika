import { describe, it, expect } from 'vitest';
import { diffDiag } from './sync.js';

describe('diffDiag — faqat o‘zgargan qismlar', () => {
  const base = { cjm: { ind: 'oquv', curBlock: 'B01', ans: { a: { v: 'HA' }, b: { v: "YO'Q" } } }, ejm: {}, funnel: { students: 10, price: 5 }, sim: {}, prices: {}, contract: {} };

  it('o‘zgarish bo‘lmasa null', () => {
    expect(diffDiag(base, JSON.parse(JSON.stringify(base)))).toBe(null);
  });

  it('javoblar savolma-savol, o‘chirilgani null', () => {
    const next = { ...base, cjm: { ...base.cjm, ans: { a: { v: 'QISMAN' }, c: { v: 'HA' } } } };
    expect(diffDiag(base, next)).toEqual({ ans: { cjm: { a: { v: 'QISMAN' }, b: null, c: { v: 'HA' } } } });
  });

  it('boshqa maydonlar kalit bo‘yicha: set va unset', () => {
    const next = { ...base, cjm: { ...base.cjm, curBlock: 'B02' }, funnel: { students: 12 }, sim: { cjm: { a: 'HA' } } };
    expect(diffDiag(base, next)).toEqual({ set: { cjm: { curBlock: 'B02' }, funnel: { students: 12 }, sim: { cjm: { a: 'HA' } } }, unset: { funnel: ['price'] } });
  });

  it('narx va shartnoma butunligicha', () => {
    const next = { ...base, prices: { 'cjm:SRV_SOP': 9 }, contract: { signed: true } };
    expect(diffDiag(base, next)).toEqual({ prices: { 'cjm:SRV_SOP': 9 }, contract: { signed: true } });
  });

  it('ko‘rinmaydigan (undefined) narx yuborilmaydi', () => {
    const { prices, contract, ...rest } = base;
    expect(diffDiag(rest, { ...rest })).toBe(null);
  });
});
