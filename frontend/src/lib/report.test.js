import { describe, it, expect } from 'vitest';
import { getQuestions } from './model.js';
import { makeEngines, combinedGroups, combinedStages, recommendedKeys, servicesPatch, chosenKeys, proposalHtml, answered } from './report.js';

const ansFor = (kind, n, v) => Object.fromEntries(getQuestions(kind, 'universal').slice(0, n).map(q => [q.id, { v }]));

describe('umumiy hisobotlar (CJM + EJM)', () => {
  const diag = {
    name: 'Test', cjm: { ind: 'universal', ans: ansFor('cjm', 30, "YO'Q") }, ejm: { ind: 'universal', ans: ansFor('ejm', 30, 'QISMAN') },
  };
  const E = makeEngines(diag);

  it('muammolar ikkala diagnostikadan yig‘iladi va og‘irlik bo‘yicha saralanadi', () => {
    expect(answered(E)).toBe(60);
    const g = combinedGroups(E);
    expect(new Set(g.map(x => x.kind))).toEqual(new Set(['cjm', 'ejm']));
    for (let i = 1; i < g.length; i++) expect(g[i - 1].max).toBeGreaterThanOrEqual(g[i].max);
    const st = combinedStages(E);
    expect(st[0].length + st[1].length + st[2].length).toBe(g.length);
  });

  it('xizmatlar tanlovi diagnostika bo‘yicha alohida saqlanadi', () => {
    const rec = recommendedKeys(E).slice(0, 8).map(r => r.key);
    expect(rec.some(k => k.startsWith('cjm:'))).toBe(true);
    const p = servicesPatch(diag, ['cjm:SRV_SOP', 'ejm:SRV_SOP'], 10);
    expect(p.cjm.services.SRV_SOP).toBe(true);
    expect(p.ejm.services.SRV_SOP).toBe(true);
    expect(p.cjm.ans).toBe(diag.cjm.ans);
    expect(chosenKeys({ ...diag, ...p }).sort()).toEqual(['cjm:SRV_SOP', 'ejm:SRV_SOP']);
    const html = proposalHtml(E, diag, ['cjm:SRV_SOP'], 10);
    expect(html).toContain('Tijorat taklifi');
    expect(html).toContain('chegirma 10%');
  });
});
