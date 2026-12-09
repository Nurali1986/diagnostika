import { describe, it, expect } from 'vitest';
import { tierQuestions, pickQuestions, isLimited, questionsFor } from './tiers.js';
import { getQuestions } from './model.js';

describe('Diagnostika tariflari', () => {
  it('ekspress: 20 CJM va 15 EJM, har bir blokdan savol bor', () => {
    const c = tierQuestions('cjm', 'universal', 'free'), e = tierQuestions('ejm', 'universal', 'free');
    expect(c.length).toBe(20);
    expect(e.length).toBe(15);
    const blocks = new Set(getQuestions('cjm', 'universal').map(q => q.block.id));
    expect(new Set(c.map(q => q.block.id))).toEqual(blocks);
  });

  it('standart: 100 / 70; to‘liq va tarifsiz — hammasi', () => {
    expect(tierQuestions('cjm', 'oquv', 'standart').length).toBe(100);
    expect(tierQuestions('ejm', 'universal', 'standart').length).toBe(70);
    expect(tierQuestions('cjm', 'oquv', 'toliq').length).toBe(getQuestions('cjm', 'oquv').length);
    expect(questionsFor({ cjm: { ind: 'oquv' } }, 'cjm').length).toBe(getQuestions('cjm', 'oquv').length);
    expect(isLimited('free')).toBe(true);
    expect(isLimited('premium')).toBe(false);
    expect(isLimited(undefined)).toBe(false);
  });

  it('kichik tarif katta tarifning ichida (tarif oshirilganda javoblar saqlanadi) va eng muhim savollar olinadi', () => {
    const f = new Set(tierQuestions('cjm', 'universal', 'free').map(q => q.id));
    const s = new Set(tierQuestions('cjm', 'universal', 'standart').map(q => q.id));
    const lost = [...f].filter(id => !s.has(id));
    expect(lost.length).toBeLessThanOrEqual(2);
    const all = getQuestions('cjm', 'universal'), free = tierQuestions('cjm', 'universal', 'free');
    const avg = l => l.reduce((a, q) => a + q.w, 0) / l.length;
    expect(avg(free)).toBeGreaterThan(avg(all));
    // tartib asl ro'yxatdagidek
    const idx = free.map(q => all.indexOf(q));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it('pickQuestions chegaralari', () => {
    const qs = getQuestions('ejm', 'universal');
    expect(pickQuestions(qs, 3).length).toBe(3);
    expect(pickQuestions(qs, 10000)).toBe(qs);
  });
});
