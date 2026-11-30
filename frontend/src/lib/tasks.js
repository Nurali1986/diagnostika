// Loyiha boshqaruvi («Kunlik Gantt» shabloni bo'yicha): progress, ish kunlari, dashboard ko'rsatkichlari.
import { parse, iso, addDays, today, daysBetween } from './ssp.js';

export const STATUSES = ['Reja', 'Jarayonda', 'Tekshiruvda', 'Tayyor'];
// Progress statusdan avtomatik chiqadi
export const PROGRESS = { Reja: 0, Jarayonda: 0.5, Tekshiruvda: 0.8, Tayyor: 1 };
export const STATUS_COLOR = { Reja: '#94A3B8', Jarayonda: '#F5A524', Tekshiruvda: '#5B8DEF', Tayyor: '#15B67A' };
export const RACI = [['r', 'Bajaruvchi'], ['a', 'Mas’ul'], ['c', 'Tasdiqlovchi'], ['i', 'Maslahat']];

// Ish kunlari (dushanba–juma), ikkala sana ham kiradi
export function workDays(a, b) {
  if (!a || !b || b < a) return 0;
  let n = 0;
  for (let d = parse(a), e = parse(b); d <= e; d.setDate(d.getDate() + 1)) { const w = d.getDay(); if (w !== 0 && w !== 6) n++; }
  return n;
}

export const isLate = (t, day = today()) => t.status !== 'Tayyor' && !!t.end_day && t.end_day < day;
// Vaqtida bajarilgan: «Tayyor» va bajarilgan sana muddatdan kech emas
export const onTime = t => t.status === 'Tayyor' && !!t.done_day && !!t.end_day && t.done_day <= t.end_day;
export const progressOf = list => (list.length ? list.reduce((a, t) => a + (PROGRESS[t.status] || 0), 0) / list.length : 0);

// Birinchilik: muhimligi yuqori va muddati yaqin vazifa oldinda
export function byPriority(a, b) {
  return (b.weight || 0) - (a.weight || 0) || String(a.end_day || '9999').localeCompare(String(b.end_day || '9999'));
}

export function summary(tasks, day = today()) {
  const c = s => tasks.filter(t => t.status === s).length;
  return { total: tasks.length, done: c('Tayyor'), doing: c('Jarayonda'), review: c('Tekshiruvda'), plan: c('Reja'), late: tasks.filter(t => isLate(t, day)).length, progress: progressOf(tasks) };
}

const norm = s => String(s || '').trim();
export function peopleOf(tasks, extra = []) {
  const set = new Map();
  [...extra, ...tasks.flatMap(t => [t.r, t.a, t.c, t.i])].map(norm).filter(Boolean).forEach(n => { if (!set.has(n.toLowerCase())) set.set(n.toLowerCase(), n); });
  return [...set.values()];
}

// Xodimlar yuklamasi: har bir RACI rolida nechta vazifada qatnashadi
export function workload(tasks, people) {
  return people.map(name => {
    const k = name.toLowerCase(), n = f => tasks.filter(t => norm(t[f]).toLowerCase() === k).length;
    const row = { name, r: n('r'), a: n('a'), c: n('c'), i: n('i') };
    return { ...row, total: row.r + row.a + row.c + row.i };
  }).filter(r => r.total > 0);
}

// Bajaruvchi KPI: berilgan / bajarilgan / vaqtida. Reyting — bajarilgan soni, teng bo'lsa vaqtida foizi bo'yicha
export function kpi(tasks, people) {
  return people.map(name => {
    const mine = tasks.filter(t => norm(t.r).toLowerCase() === name.toLowerCase());
    const done = mine.filter(t => t.status === 'Tayyor'), ot = done.filter(onTime).length;
    return { name, given: mine.length, done: done.length, pct: mine.length ? done.length / mine.length : 0, onTime: ot, late: done.length - ot, onTimePct: done.length ? ot / done.length : 0, left: mine.length - done.length };
  }).filter(r => r.given > 0).sort((a, b) => b.done - a.done || b.onTimePct - a.onTimePct);
}

// Haftalik ko'rsatkichlar: muddati shu haftaga to'g'ri kelgan vazifalar
export function weekly(tasks, start, day = today()) {
  const ends = tasks.map(t => t.end_day).filter(Boolean).sort();
  if (!start || !ends.length) return [];
  const out = [];
  for (let from = start, n = 1; from <= ends[ends.length - 1] && n <= 60; from = addDays(from, 7), n++) {
    const to = addDays(from, 6), list = tasks.filter(t => t.end_day && t.end_day >= from && t.end_day <= to);
    out.push({ n, from, to, due: list.length, done: list.filter(t => t.status === 'Tayyor').length, doing: list.filter(t => t.status === 'Jarayonda' || t.status === 'Tekshiruvda').length,
      late: list.filter(t => isLate(t, day)).length, progress: progressOf(list), current: from <= day && day <= to });
  }
  return out;
}

// Gantt uchun sana oralig'i (dushanbadan boshlanadi)
export function ganttRange(tasks) {
  const starts = tasks.map(t => t.start_day || t.end_day).filter(Boolean).sort(), ends = tasks.map(t => t.end_day || t.start_day).filter(Boolean).sort();
  let from = starts[0] || today(), to = ends[ends.length - 1] || addDays(from, 30);
  const d = parse(from); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); from = iso(d);
  if (daysBetween(from, to) < 27) to = addDays(from, 27);
  if (daysBetween(from, to) > 400) to = addDays(from, 400);
  const days = [];
  for (let x = from; x <= to; x = addDays(x, 1)) days.push(x);
  return { from, to, days };
}

// Yo'nalishlar kesimida bajarilish (o'sish progressi uchun)
export function byDir(tasks) {
  const m = new Map();
  tasks.forEach(t => { const k = t.dir || ''; const r = m.get(k) || { dir: k, total: 0, done: 0, doing: 0 }; r.total++; if (t.status === 'Tayyor') r.done++; else if (t.status !== 'Reja') r.doing++; m.set(k, r); });
  return [...m.values()];
}
