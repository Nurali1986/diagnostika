import { describe, it, expect, afterAll } from 'vitest';
import { setStageRegistry, STAGES, CHAIN, ALL_STAGES, RATE_KEYS, RATE_LABELS, funnelCfg, normBench, targetReport, currentRates, simulate, totalSales } from './funnel.js';
import { stageScores } from './model.js';

afterAll(() => setStageRegistry([]));

describe('Voronka bosqichlarini sozlash', () => {
  it('boshlang‘ich ro‘yxat o‘zgarmagan', () => {
    setStageRegistry([]);
    expect(CHAIN).toEqual(['xabardorlik', 'kliklar', 'qiziqish', 'murojaat', 'diagnostika', 'shartnoma']);
    expect(STAGES.length).toBe(8);
  });

  it('admin yangi bosqich qo‘shadi (Ishonch: Layk) va boshqasini yashiradi', () => {
    setStageRegistry([
      { key: 'xabardorlik' }, { key: 'c_tashqi', custom: true, group: 'tanilish', label: 'Tashqi reklama', icon: '🪧', val: 5000 },
      { key: 'kliklar' }, { key: 'qiziqish' }, { key: 'c_layk', custom: true, group: 'ishonch', label: 'Layk / ulashish', bench: { yaxshi: 50 } },
      { key: 'murojaat' }, { key: 'diagnostika', hidden: true }, { key: 'shartnoma', hidden: true },
    ]);
    expect(CHAIN).toEqual(['xabardorlik', 'c_tashqi', 'kliklar', 'qiziqish', 'c_layk', 'murojaat', 'shartnoma']); // shartnomani yashirib bo'lmaydi
    expect(ALL_STAGES.some(s => s.key === 'diagnostika')).toBe(true);
    expect(STAGES.some(s => s.key === 'diagnostika')).toBe(false);
    expect(RATE_KEYS).toContain('c_layk');
    expect(RATE_LABELS.c_layk).toBe('Qiziqqan (yozgan) → Layk / ulashish');
    expect(RATE_LABELS.murojaat).toBe('Layk / ulashish → Murojaat (yozgan / qo‘ng‘iroq)');
    expect(normBench({}).c_layk).toEqual({ past: 20, ortacha: 30, yaxshi: 50, ship: 55 });
  });

  it('maqsad yangi zanjir bo‘yicha pastdan yuqoriga hisoblanadi', () => {
    const cfg = funnelCfg({ vals: { shartnoma: 10, murojaat: 50, c_layk: 200, qiziqish: 400, kliklar: 2000, c_tashqi: 20000, xabardorlik: 100000 }, students: 100 });
    expect(cfg.chain).toEqual(CHAIN);
    const r = targetReport(cfg, normBench({}), { goal: 20, level: 'yaxshi', locks: {}, rates: {} });
    expect(r.values.shartnoma).toBe(20 - r.values.tavsiya - r.values.qayta);
    expect(r.values.murojaat).toBe(Math.ceil(r.values.shartnoma / 0.4));          // murojaat → shartnoma (diagnostika yo'q)
    expect(r.values.c_layk).toBe(Math.ceil(r.values.murojaat / 0.4));             // layk → murojaat
    expect(r.values.qiziqish).toBe(Math.ceil(r.values.c_layk / 0.5));             // qiziqqan → layk (admin bergan «yaxshi» 50%)
    expect(r.rows.map(x => x.key)).not.toContain('diagnostika');
    expect(currentRates(cfg.vals, 100, cfg.chain, cfg.base).c_layk).toBe(0.5);
  });

  it('biznes uchun bosqichni o‘chirish (onlayn biznes — tashrif yo‘q)', () => {
    setStageRegistry([]);
    const cfg = funnelCfg({ hidden: ['diagnostika', 'qayta', 'shartnoma'], vals: { murojaat: 90, diagnostika: 36, shartnoma: 9, qayta: 5 } });
    expect(cfg.chain).toEqual(['xabardorlik', 'kliklar', 'qiziqish', 'murojaat', 'shartnoma']);
    expect(cfg.base).toEqual(['tavsiya']);
    const r = targetReport(cfg, normBench({}), { goal: 20, level: 'yaxshi', locks: {}, rates: {} });
    expect(r.values.qayta).toBe(0);
    expect(r.values.murojaat).toBe(Math.ceil(r.values.shartnoma / 0.4));
    expect(r.rows.find(x => x.key === 'shartnoma').ratePct).toBeCloseTo(40);
    const out = simulate(cfg, normBench({}), {}, {}, r.values);
    expect(out.diagnostika).toBeUndefined();
    expect(totalSales({ shartnoma: 9, tavsiya: 1 })).toBe(10);
  });

  it('yangi bosqichning diagnostika bali — guruhidagi bosqichlar o‘rtachasi', () => {
    setStageRegistry([{ key: 'c_layk', custom: true, group: 'ishonch', label: 'Layk' }]);
    const s = stageScores([], {}, [], {}, true);
    expect(s.c_layk).toBe(s.qiziqish);
  });
});
