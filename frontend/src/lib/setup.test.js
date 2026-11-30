import { describe, it, expect } from 'vitest';
import { indFor, sharedProfile, sharedInd, setupPatch, hasProfile } from './setup.js';

describe('umumiy profil va yo‘nalish', () => {
  it('EJM’da moduli yo‘q soha universal auditga tushadi', () => {
    expect(indFor('ejm', 'ishlab')).toBe('universal');
    expect(indFor('ejm', 'oquv')).toBe('oquv');
    expect(indFor('cjm', 'ishlab')).toBe('ishlab');
    expect(indFor('cjm', 'yoq-soha')).toBe('universal');
  });
  it('profil va yo‘nalish ikkala diagnostikaga yoziladi', () => {
    const diag = { name: 'BA holding', cjm: { ans: { 'B01-0-0': { v: 'HA' } } }, ejm: {} };
    expect(hasProfile(diag)).toBe(false);
    expect(sharedProfile(diag).name).toBe('BA holding');
    const p = setupPatch(diag, { profile: { name: 'BA holding', staff: '7800' }, ind: 'ishlab' });
    expect(p.cjm.profile.staff).toBe('7800');
    expect(p.ejm.profile.staff).toBe('7800');
    expect(p.cjm.ind).toBe('ishlab');
    expect(p.ejm.ind).toBe('universal');
    expect(p.cjm.ans['B01-0-0'].v).toBe('HA'); // javoblar saqlanadi
    const d2 = { ...diag, ...p };
    expect(sharedInd(d2)).toBe('ishlab');
    expect(hasProfile(d2)).toBe(true);
  });
});
