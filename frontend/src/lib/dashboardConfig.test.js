import { describe, it, expect } from 'vitest';
import { FRONTEND_ITEMS, BACKEND_ITEMS } from './dashboardConfig.js';
import { CJM_DRIVERS, getQuestions } from './model.js';

const sub = qid => qid.split('-').slice(0, 2).join('-');

describe('dashboard panellari', () => {
  it('voronkaga ta’sir qiluvchi har bir CJM bo‘limi Tashqi yoki Ichki tizim panelidan ochiladi', () => {
    const open = new Set([...FRONTEND_ITEMS, ...BACKEND_ITEMS].map(i => sub(i.qid)));
    const missing = Object.keys(CJM_DRIVERS).filter(k => !open.has(k));
    expect(missing).toEqual([]);
  });
  it('har bir panel elementi mavjud savolga ishora qiladi', () => {
    const ids = new Set(getQuestions('cjm').map(q => q.id));
    [...FRONTEND_ITEMS, ...BACKEND_ITEMS].forEach(i => expect(ids.has(i.qid), i.label).toBe(true));
  });
});
