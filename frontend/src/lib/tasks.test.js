import { describe, it, expect } from 'vitest';
import { workDays, isLate, onTime, summary, workload, kpi, weekly, ganttRange, byPriority, peopleOf, byDir } from './tasks.js';

const T = [
  { title: 'A', r: 'Ibrohim', a: 'Mirsaid', c: 'Adham', i: '', start_day: '2026-06-02', end_day: '2026-06-09', status: 'Tayyor', done_day: '2026-06-08', weight: 5, dir: 'sotuv' },
  { title: 'B', r: 'Ibrohim', a: 'Mirsaid', c: '', i: '', start_day: '2026-06-09', end_day: '2026-06-16', status: 'Tayyor', done_day: '2026-07-15', weight: 3, dir: 'sotuv' },
  { title: 'C', r: 'Madina', a: 'Mirsaid', c: '', i: '', start_day: '2026-06-09', end_day: '2026-06-11', status: 'Jarayonda', weight: 5, dir: 'hr' },
  { title: 'D', r: 'madina ', a: '', c: '', i: '', start_day: '2026-06-16', end_day: '2026-06-23', status: 'Reja', weight: 4, dir: '' },
];

describe('Loyiha boshqaruvi', () => {
  it('ish kunlari — dushanba–juma (NETWORKDAYS kabi)', () => {
    expect(workDays('2026-06-02', '2026-06-09')).toBe(6);
    expect(workDays('2026-06-08', '2026-06-09')).toBe(2);
    expect(workDays('2026-06-06', '2026-06-07')).toBe(0);
    expect(workDays('', '2026-06-07')).toBe(0);
  });

  it('muddati o‘tgan va vaqtida bajarilgan', () => {
    expect(isLate(T[2], '2026-06-12')).toBe(true);
    expect(isLate(T[2], '2026-06-11')).toBe(false);
    expect(isLate(T[1], '2026-12-01')).toBe(false); // tayyor — kechikkan hisoblanmaydi
    expect(onTime(T[0])).toBe(true);
    expect(onTime(T[1])).toBe(false);
  });

  it('umumiy holat: progress statusdan (0 / 50 / 80 / 100%)', () => {
    const s = summary(T, '2026-06-20');
    expect(s).toMatchObject({ total: 4, done: 2, doing: 1, plan: 1, late: 1 });
    expect(s.progress).toBeCloseTo((1 + 1 + 0.5 + 0) / 4);
  });

  it('yuklama va KPI ismlar bo‘yicha (katta-kichik harf va bo‘shliq farq qilmaydi)', () => {
    const people = peopleOf(T);
    expect(people).toEqual(['Ibrohim', 'Mirsaid', 'Adham', 'Madina']);
    expect(workload(T, people).find(p => p.name === 'Mirsaid')).toMatchObject({ a: 3, total: 3 });
    const k = kpi(T, people);
    expect(k[0]).toMatchObject({ name: 'Ibrohim', given: 2, done: 2, onTime: 1, late: 1, onTimePct: 0.5 });
    expect(k[1]).toMatchObject({ name: 'Madina', given: 2, done: 0, left: 2 });
  });

  it('haftalik ko‘rsatkichlar va Gantt oralig‘i', () => {
    const w = weekly(T, '2026-06-01', '2026-06-20');
    expect(w.map(x => x.due)).toEqual([0, 2, 1, 1]);
    expect(w[1]).toMatchObject({ done: 1, doing: 1, late: 1 });
    expect(w[2].current).toBe(true);
    const g = ganttRange(T);
    expect(g.from).toBe('2026-06-01'); // dushanba
    expect(g.days.length).toBe(28);
  });

  it('birinchilik va yo‘nalishlar', () => {
    expect([...T].sort(byPriority).map(t => t.title)).toEqual(['A', 'C', 'D', 'B']);
    expect(byDir(T).find(d => d.dir === 'sotuv')).toMatchObject({ total: 2, done: 2 });
  });
});
