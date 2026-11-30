import { describe, it, expect } from 'vitest';
import { strategy, pipeline, nextDay, shiftMonth, monthName, weekday, inMonth, countBy } from './content.js';

const items = [
  { kind: 'plan', day: '2026-06-01', goal: 'Tanilish', status: 'Post qilingan', ctype: 'Expertniy' },
  { kind: 'plan', day: '2026-06-02', goal: 'Tanilish', status: 'Montaj qilingan', ctype: 'Expertniy' },
  { kind: 'plan', day: '2026-06-04', goal: 'Sotuv', status: 'Post qilingan', ctype: 'Sotuvchi' },
  { kind: 'plan', day: '2026-06-05', goal: '', status: '', ctype: '' },
  { kind: 'plan', day: '2026-07-01', goal: 'Sotuv', status: 'Post qilingan' },
  { kind: 'idea', day: null, goal: 'Tanilish', status: 'Yangi' },
];

describe('Kontent reja', () => {
  it('oylik strategiya: reja, jadvaldagi va e’lon qilingan soni, ulushlar', () => {
    const s = strategy(items, '2026-06', { 'Tanilish': 15, 'Ishonch': 7, 'Sotuv': 8 });
    const row = k => s.rows.find(r => r.key === k);
    expect(row('Tanilish')).toMatchObject({ plan: 15, scheduled: 2, fact: 1, planShare: 0.5, factShare: 0.5 });
    expect(row('Sotuv')).toMatchObject({ plan: 8, scheduled: 1, fact: 1, done: 0.125 });
    expect(row('Ishonch')).toMatchObject({ plan: 7, scheduled: 0, fact: 0, done: 0 });
    expect(row('Maqsadsiz')).toMatchObject({ scheduled: 1, fact: 0 });
    expect(s.total).toMatchObject({ plan: 30, scheduled: 4, fact: 2 });
    expect(s.total.done).toBeCloseTo(2 / 30);
  });

  it('g‘oyalar va boshqa oylar oylik rejaga kirmaydi', () => {
    expect(inMonth(items, '2026-06').length).toBe(4);
    expect(inMonth(items, '2026-07').length).toBe(1);
    expect(strategy(items, '2026-08', {}).total).toMatchObject({ plan: 0, fact: 0, done: null });
  });

  it('bosqichlar: holati bo‘sh kontent «Reja» hisoblanadi', () => {
    const p = Object.fromEntries(pipeline(inMonth(items, '2026-06')).map(x => [x.status, x.n]));
    expect(p).toEqual({ 'Reja': 1, 'Ssenariy yozilgan': 0, 'Syomka qilingan': 0, 'Montaj qilingan': 1, 'Post qilingan': 2 });
    expect(countBy(inMonth(items, '2026-06'), 'ctype')[0]).toEqual(['Expertniy', 2]);
  });

  it('sana yordamchilari', () => {
    expect(nextDay(items, '2026-06')).toBe('2026-06-06');
    expect(nextDay(items, '2026-09')).toBe('2026-09-01');
    expect(nextDay([{ kind: 'plan', day: '2026-06-30' }], '2026-06')).toBe('2026-06-30');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(monthName('2026-06')).toBe('Iyun 2026');
    expect(weekday('2026-06-01')).toBe('Dushanba');
  });
});
