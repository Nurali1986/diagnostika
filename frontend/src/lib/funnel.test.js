import { describe, it, expect } from 'vitest';
import {
  DEFAULT_BENCH, RATE_KEYS, normBench, funnelCfg, computeTarget, targetReport, simulate,
  totalSales, rateStatus, defaultTarget, fmtMoney, budgetSaving, defaultMultiplier, funnelScale, monthlyGoal,
} from './funnel.js';

const bench = normBench(DEFAULT_BENCH);
// Bolajon xususiy maktabi: hozirgi raqamlar
const bolajon = funnelCfg({
  vals: { xabardorlik: 90000, kliklar: 2200, qiziqish: 700, murojaat: 150, diagnostika: 30, shartnoma: 6, qayta: 1, tavsiya: 1 },
  students: 140, capacity: 240,
});
const T = (o = {}) => ({ goal: 18, level: 'yaxshi', locks: {}, rates: {}, ...o });

describe('teskari voronka (maqsaddan yuqoriga)', () => {
  it('Bolajon: maqsad 18, daraja «Yaxshi»', () => {
    // 18 = reklamadan 13 + tavsiya 4 (140 × 3%) + qayta sotuv 1
    const r = computeTarget(T(), bench, 140, bolajon.vals);
    expect(r.values).toEqual({
      tavsiya: 4, qayta: 1, shartnoma: 13, diagnostika: 33, murojaat: 74, qiziqish: 185, kliklar: 529, xabardorlik: 17634,
    });
    expect(r.total).toBe(18);
  });

  it('Bolajon: yuqori bosqichlar «Yetarli», sotuv bosqichlari 🟡', () => {
    const rep = targetReport(bolajon, bench, T());
    const row = k => rep.rows.find(r => r.key === k);
    ['xabardorlik', 'kliklar', 'qiziqish', 'murojaat'].forEach(k => expect(row(k).sufficient).toBe(true));
    expect(row('murojaat').reserve).toBe(76);
    expect(row('diagnostika').sufficient).toBe(false);
    expect(row('diagnostika').rateStatus).toBe('warn'); // 45% = yaxshi
    expect(row('shartnoma').sufficient).toBe(false);
    expect(row('shartnoma').rateStatus).toBe('warn'); // 40% = yaxshi
  });

  it('son qulflansa: ostidagi foiz qayta hisoblanadi, yuqorisi qulflangan sondan', () => {
    const r = computeTarget(T({ locks: { murojaat: 100 } }), bench, 140, bolajon.vals);
    expect(r.values.murojaat).toBe(100);
    expect(r.values.diagnostika).toBe(33);
    expect(r.rates.diagnostika).toBeCloseTo(0.33, 10); // 33 / 100
    expect(r.values.qiziqish).toBe(250); // 100 / 0,40
    expect(r.values.kliklar).toBe(715); // 250 / 0,35 = 714,3
  });

  it('hamma qator qo‘lda kiritilsa, avtomatik hisob hech bir sonni o‘zgartirmaydi', () => {
    const locks = { xabardorlik: 50000, kliklar: 1000, qiziqish: 300, murojaat: 90, diagnostika: 40, shartnoma: 15, qayta: 120, tavsiya: 3 };
    const r = computeTarget(T({ locks, goal: 999 }), bench, 140);
    expect(r.values).toEqual(locks);
    expect(r.rates.shartnoma).toBeCloseTo(15 / 40, 10);
    expect(r.total).toBe(138); // 15 + 120 + 3
  });

  it('tashrif → shartnoma 60% → 🔴 «Real emas»', () => {
    const rep = targetReport(bolajon, bench, T({ rates: { shartnoma: 60 } }));
    expect(rep.rows.find(r => r.key === 'shartnoma').rateStatus).toBe('bad');
    expect(rep.warnings.some(w => w.level === 'bad' && w.text.includes('real emas'))).toBe(true);
    expect(rep.values.diagnostika).toBe(22); // 13 / 0,60 = 21,7
  });

  it('davr va byudjet tavsiyasi: qamrov yetarli bo‘lsa byudjet oshirilmaydi', () => {
    const rep = targetReport({ ...bolajon, adBudget: 24000000 }, bench, T({ months: 3 }));
    expect(rep.months).toBe(3);
    expect(rep.budget).toMatchObject({ known: true, enough: true, monthly: 24000000, extraMonthly: 0, total: 72000000 });
    expect(rep.stepPerMonth).toBeCloseTo((18 - 8) / 3, 10);
    expect(rep.warnings.some(w => w.text.includes('12 oydan') || w.text.startsWith('Sig‘im'))).toBe(false);
  });

  it('byudjet tavsiyasi: qamrov yetmasa byudjet proporsional oshadi', () => {
    const rep = targetReport({ ...bolajon, adBudget: 24000000 }, bench, T({ goal: 100, months: 6 }));
    // 100 − 4 − 1 = 95 → 238 → 529 → 1323 → 3780 → 126 000 ko‘rish; 126 000 / 90 000 = 1,4
    expect(rep.values.xabardorlik).toBe(126000);
    expect(rep.budget.enough).toBe(false);
    expect(rep.budget.monthly).toBe(33600000);
    expect(rep.budget.total).toBe(33600000 * 6);
  });

  it('byudjet kiritilmagan bo‘lsa tavsiya berilmaydi, davr standart 3 oy', () => {
    const rep = targetReport(bolajon, bench, T());
    expect(rep.budget.known).toBe(false);
    expect(rep.months).toBe(3);
  });

  it('qulflangan sonlar mantiqsiz bo‘lsa (pastki > yuqori) → xato', () => {
    const rep = targetReport(bolajon, bench, T({ locks: { murojaat: 20 } }));
    expect(rep.warnings.some(w => w.text.startsWith('Xato'))).toBe(true);
  });

  it('daraja o‘zgarsa foizlar jadvaldan olinadi', () => {
    const r = computeTarget(T({ level: 'ortacha' }), bench, 140, bolajon.vals);
    expect(r.values.tavsiya).toBe(2); // 140 × 1,5% = 2,1
    expect(r.values.diagnostika).toBe(50); // 15 / 0,30
  });

  it('eski diagnostika: maqsad yo‘q bo‘lsa hozirgi jami × 3', () => {
    expect(defaultTarget(bolajon.vals)).toMatchObject({ goal: 24, level: 'yaxshi', confirmed: false });
  });
});

describe('simulyatsiya (mezonlar o‘zgarganda voronka maqsadga qarab siljiydi)', () => {
  const KEYS = ['xabardorlik', ...RATE_KEYS];
  const S = v => Object.fromEntries(KEYS.map(k => [k, v]));
  // Maqsad hozirgidan har bosqichda katta
  const tv = { xabardorlik: 120000, kliklar: 3600, qiziqish: 1260, murojaat: 504, diagnostika: 227, shartnoma: 91, qayta: 4, tavsiya: 5 };

  it('o‘zgarish bo‘lmasa voronka o‘zgarmaydi', () => {
    const out = simulate(bolajon, bench, S(0.2), S(0.2), tv);
    Object.keys(bolajon.vals).forEach(k => expect(out[k]).toBeCloseTo(bolajon.vals[k], 6));
  });

  it('hamma mezon «HA» → sonlar aynan maqsad sonlariga teng', () => {
    const out = simulate(bolajon, bench, S(0.2), S(1), tv);
    Object.keys(tv).forEach(k => expect(out[k]).toBeCloseTo(tv[k], 6));
    expect(totalSales(out)).toBeCloseTo(100, 6);
  });

  it('yarim yo‘l: qamrov va foizlar hozirgi bilan maqsad o‘rtasida', () => {
    const out = simulate(bolajon, bench, S(0.2), S(0.6), tv); // progress = 0,5
    expect(out.xabardorlik).toBeCloseTo(105000, 6);
    Object.keys(tv).forEach(k => { expect(out[k]).toBeGreaterThan(bolajon.vals[k]); expect(out[k]).toBeLessThan(tv[k]); });
  });

  it('faqat qamrov mezonlari yaxshilansa, o‘sish pastki bosqichlarga ham qisman o‘tadi', () => {
    const out = simulate(bolajon, bench, S(0.2), { ...S(0.2), xabardorlik: 1 }, tv);
    expect(out.xabardorlik).toBe(120000);
    expect(out.kliklar).toBeCloseTo(2200 + (3600 - 2200) / 2, 6);   // P = 1/2
    expect(out.shartnoma).toBeCloseTo(6 + (91 - 6) / 6, 6);        // P = 1/6
    expect(out.tavsiya).toBe(1);
  });

  it('maqsad hozirgidan past bo‘lgan bosqich («yetarli») yaxshilanishda kamaymaydi', () => {
    const low = { ...tv, xabardorlik: 17634, kliklar: 529 };
    const out = simulate(bolajon, bench, S(0.2), S(1), low);
    expect(out.xabardorlik).toBe(90000);
    expect(out.kliklar).toBe(2200);
    expect(out.shartnoma).toBeCloseTo(91, 6);
    expect(totalSales(out)).toBeCloseTo(100, 6); // jami baribir maqsadga teng
  });

  it('mezonlar pasaysa sonlar kamayadi, ko‘pi bilan yarmigacha', () => {
    const out = simulate(bolajon, bench, S(0.5), S(0.2), tv); // progress = −0,6
    expect(out.xabardorlik).toBeCloseTo(90000 * 0.7, 6);
    expect(out.shartnoma).toBeCloseTo(6 * 0.7, 6);
    expect(out.tavsiya).toBeCloseTo(0.7, 6);
    expect(simulate(bolajon, bench, S(0.5), S(0), tv).shartnoma).toBeCloseTo(3, 6);
  });

  it('juda og‘ir ahvoldagi firma: hamma «HA» → maqsaddan oshmaydi', () => {
    const weak = funnelCfg({ vals: { xabardorlik: 15100, kliklar: 680, qiziqish: 320, murojaat: 25, diagnostika: 8, shartnoma: 3, qayta: 1, tavsiya: 1 } });
    const goal = { xabardorlik: 20000, kliklar: 1000, qiziqish: 480, murojaat: 60, diagnostika: 24, shartnoma: 9, qayta: 2, tavsiya: 2 };
    const out = simulate(weak, bench, S(0), S(1), goal);
    Object.keys(goal).forEach(k => expect(out[k]).toBeCloseTo(goal[k], 6)); // avval 3 584 shartnoma chiqardi
  });

  it('avtomatik maqsadda tavsiya hozirgidan kam bo‘lmaydi', () => {
    const c = funnelCfg({ vals: { ...bolajon.vals, tavsiya: 5 }, students: 46 });
    const r = computeTarget(T({ goal: 120 }), bench, 46, c.vals);
    expect(r.values.tavsiya).toBe(5); // 46 × 3% = 1, lekin hozir 5
    expect(r.values.shartnoma).toBe(114);
    expect(r.total).toBe(120);
  });
});

describe('maqsad turi: oylik yoki umumiy', () => {
  it('umumiy maqsad davr oylariga bo‘linadi (yuqoriga yaxlitlanadi)', () => {
    expect(monthlyGoal({ goal: 300, goalType: 'total', months: 12 })).toBe(25);
    expect(monthlyGoal({ goal: 100, goalType: 'total', months: 3 })).toBe(34);
    expect(monthlyGoal({ goal: 150, goalType: 'monthly', months: 3 })).toBe(150);
    expect(monthlyGoal({ goal: 150 })).toBe(150); // eski yozuvlar — oylik
  });
  it('umumiy maqsad bilan voronka oylik hisoblanadi', () => {
    const a = targetReport(bolajon, bench, T({ goal: 54, goalType: 'total', months: 3 }));
    const b = targetReport(bolajon, bench, T({ goal: 18, months: 3 }));
    expect(a.values).toEqual(b.values);
    expect(a.goalType).toBe('total');
    expect(a.periodTotal).toBe(54);
  });
});

describe('voronka o‘lchami va avtomatik maqsad', () => {
  it('maqsad kiritilmagan: hozirgi holat katta, taklif ixcham', () => {
    expect(funnelScale(46, 184, false)).toEqual({ cur: 1, tgt: 0.62 });
  });
  it('katta maqsad: taklif katta, hozirgi kichik; teng bo‘lsa — bir xil', () => {
    expect(funnelScale(46, 120, true)).toEqual({ cur: 0.63, tgt: 1 });
    expect(funnelScale(120, 120, true)).toEqual({ cur: 1, tgt: 1 });
    expect(funnelScale(60, 120, true).cur).toBeCloseTo(0.7, 10); // simulyatsiyada hozirgi o‘sgani sari kattalashadi
  });
  it('maqsadsiz o‘sish 3–5 barobar: bal past — ko‘proq', () => {
    expect(defaultMultiplier(0)).toBe(5);
    expect(defaultMultiplier(0.259)).toBe(4.5);
    expect(defaultMultiplier(1)).toBe(3);
    expect(defaultTarget({ shartnoma: 40, qayta: 1, tavsiya: 5 }, 4.5).goal).toBe(207);
  });
});

describe('reklama byudjeti', () => {
  it('kunlik byudjet oylikka aylantiriladi; valyuta saqlanadi', () => {
    const c = funnelCfg({ adBudget: 100, adPeriod: 'day', adCurrency: 'USD', usdRate: 12500 });
    expect(c.adBudget).toBe(3000);
    expect(c.adBudgetRaw).toBe(100);
    expect(fmtMoney(3000, c)).toBe('3 000 $ (≈ 37 500 000 so‘m)');
    expect(fmtMoney(24000000, funnelCfg({ adBudget: 24000000, usdRate: 12000 }))).toBe('24 000 000 so‘m (≈ 2 000 $)');
  });
  it('tavsiyada kunlik summa ham chiqadi', () => {
    const rep = targetReport({ ...bolajon, adBudget: 3000 }, bench, T({ goal: 100, months: 2 }));
    expect(rep.budget.monthly).toBe(4200); // ×1,4
    expect(rep.budget.daily).toBeCloseTo(140, 10);
    expect(rep.budget.total).toBe(8400);
  });
  it('ichki tizim yaxshilansa byudjet 50% gacha tejaladi', () => {
    expect(budgetSaving(0.2, 0.2).share).toBe(0);
    expect(budgetSaving(0.2, 0.36).share).toBeCloseTo(0.1, 10); // 20% yaxshilanish → 10%
    expect(budgetSaving(0.2, 1).share).toBeCloseTo(0.5, 10);
    expect(budgetSaving(0.5, 0.2).share).toBe(0); // yomonlashsa tejash yo‘q
  });
});

describe('yordamchi funksiyalar', () => {
  it('jami sotuv = shartnoma + qayta sotuv + tavsiya', () => {
    expect(totalSales(bolajon.vals)).toBe(8);
    expect(totalSales({ shartnoma: 40, qayta: 1, tavsiya: 5 })).toBe(46);
  });
  it('foiz holati chegaralari', () => {
    const b = bench.shartnoma; // 20 / 30 / 40 / 55
    expect(rateStatus(30, b)).toBe('ok');
    expect(rateStatus(40, b)).toBe('warn');
    expect(rateStatus(55, b)).toBe('hard');
    expect(rateStatus(55.5, b)).toBe('bad');
  });
  it('eski funnel yozuvi (u koeffitsientlari bilan) xatosiz o‘qiladi', () => {
    const c = funnelCfg({ vals: { xabardorlik: 100 }, labels: { qayta: ' ' }, u: { xabardorlik: 4 } });
    expect(c.vals.xabardorlik).toBe(100);
    expect(c.labels.qayta).toBe('Qayta sotuv');
    expect(c.students).toBe(0);
    expect(c.adBudget).toBe(0);
    expect(c.target).toBe(null);
  });
});
