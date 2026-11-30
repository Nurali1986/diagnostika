import { describe, it, expect } from 'vitest';
import { mostUsed, filled, copyMonth, channelsOf, cell, mkey, NONE } from './mstrategy.js';

const cells = {
  '2026-01': { tanilish: { m: 'SMM marketing', on: 'Instagram', off: 'Pautina' } },
  '2026-02': { tanilish: { m: 'SMM marketing', on: 'Instagram', off: NONE } },
  '2026-03': { tanilish: { m: 'Virusli marketing', on: 'Telegram', off: NONE } },
  '2027-01': { tanilish: { m: 'Virusli marketing', on: 'TikTok', off: 'Banner' } },
  '2027-02': { tanilish: { m: 'Virusli marketing', on: 'TikTok', off: 'Banner' } },
};

describe('Marketing strategik reja', () => {
  it('yil bo‘yicha eng ko‘p ishlatilgan usul va yo‘nalish («Ishlatilmaydi» hisobga olinmaydi)', () => {
    expect(mostUsed(cells, [2026], 'tanilish', 'm')).toEqual({ value: 'SMM marketing', count: 2 });
    expect(mostUsed(cells, [2026], 'tanilish', 'off')).toEqual({ value: 'Pautina', count: 1 });
    expect(mostUsed(cells, [2026, 2027], 'tanilish', 'm')).toEqual({ value: 'Virusli marketing', count: 3 });
    expect(mostUsed(cells, [2028], 'tanilish', 'm')).toBe(null);
    expect(mostUsed(cells, [2026], 'sotuv', 'm')).toBe(null);
  });

  it('to‘ldirilganlik', () => {
    expect(filled(cells, 2026)).toEqual({ n: 9, total: 180 });
  });

  it('oyni nusxalash: bo‘sh oylarga yoki hammasiga', () => {
    const a = copyMonth(cells, 2026, 0, true);
    expect(cell(a, 2026, 2, 'tanilish').m).toBe('Virusli marketing'); // to'ldirilgani saqlanadi
    expect(cell(a, 2026, 11, 'tanilish')).toEqual({ m: 'SMM marketing', on: 'Instagram', off: 'Pautina' });
    expect(cell(a, 2026, 1, 'tanilish').off).toBe(NONE);
    const b = copyMonth(cells, 2026, 0, false);
    expect(cell(b, 2026, 2, 'tanilish').m).toBe('SMM marketing');
    expect(cell(b, 2027, 0, 'tanilish').on).toBe('TikTok'); // boshqa yilga tegmaydi
    expect(mkey(2026, 11)).toBe('2026-12');
  });

  it('oyning yo‘nalishlari', () => {
    expect(channelsOf(cells, 2027, 0)).toEqual(['TikTok', 'Banner']);
    expect(channelsOf(cells, 2026, 1)).toEqual(['Instagram']);
  });
});
