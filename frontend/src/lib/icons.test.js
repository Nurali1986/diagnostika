import { describe, it, expect } from 'vitest';
import { ICONS, iconOf, splitIcons, stripIcons, replaceHtml, hasIcon, EMOJI_RE } from './icons.js';
import fs from 'node:fs';
import path from 'node:path';

describe('Ikonkalar', () => {
  it('ilovadagi har bir emoji uchun ikonka bor', () => {
    const missing = new Set();
    const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.jsx?$/.test(e.name) && !/test|icons\.js/.test(e.name)) {
        for (const m of fs.readFileSync(p, 'utf8').matchAll(EMOJI_RE)) { const ic = iconOf(m[0]); if (!ic || !ICONS[ic.name]) missing.add(m[0]); }
      }
    });
    walk(path.resolve(__dirname, '..'));
    expect([...missing]).toEqual([]);
  });

  it('matn bo‘laklarga ajraladi, notanish belgi va oddiy belgilar o‘zgarmaydi', () => {
    expect(splitIcons('📊 Dashboard')).toEqual([{ name: 'chart' }, ' Dashboard']);
    expect(splitIcons('✓ Saqlandi ▲ +5% × 3')).toEqual(['✓ Saqlandi ▲ +5% × 3']);
    expect(splitIcons('⚙️ Sozlama')[0]).toEqual({ name: 'gear' }); // variatsiya belgisi bilan
    expect(hasIcon('🦄 nomaʼlum')).toBe(false);
    expect(stripIcons('🎯 Strategiya')).toBe('Strategiya');
  });

  it('HTML: atributlarga tegmaydi, option ichida olib tashlanadi', () => {
    const h = replaceHtml('<b title="🎯 x">🎯 Maqsad</b><select><option>🎯 A</option></select>');
    expect(h).toContain('title="🎯 x"');
    expect(h).toContain('<svg class="ic"');
    expect(h).toContain('<option>A</option>');
    expect(replaceHtml('oddiy matn')).toBe('oddiy matn');
  });
});
