// Marketing strategik reja: 5 bosqich × oylar. Har bir oyda har bir bosqich uchun marketing usuli, online va offline yo'nalish tanlanadi.
// Saqlanish: diag.mkt.strategy = { start: 2026, years: 3, cells: { '2026-01': { tanilish: { m, on, off } } } }
export const STAGES = [
  { key: 'tanilish', name: 'Tanilish', block: 'B03', cls: 'tanilish', methods: ['SMM marketing', 'Virusli marketing', 'Yashirin marketing', 'PR marketing', 'Maqola marketingi'] },
  { key: 'ishonch', name: 'Ishonch qozonish', block: 'B04', cls: 'ishonch', methods: ['Munosabat marketingi', 'Kontent marketing', 'Ko‘rgazma marketingi', 'Bulutli marketing', 'Telemarketing'] },
  { key: 'sotuv', name: 'Sotuv qilish', block: 'B05', cls: 'sotuv', methods: ['CTA marketing', 'Kamchilik (tanqislik) marketingi', 'Transaksion marketing', 'Niche marketing', 'To‘g‘ridan-to‘g‘ri marketing'] },
  { key: 'gamxorlik', name: 'G‘amxo‘rlik qilish', block: 'B07', cls: 'qayta', methods: ['Bepul marketing', 'Gumanistik marketing', 'Sabab marketingi', 'Mavsumiy marketing', 'Turli xillik marketingi'] },
  { key: 'tavsiya', name: 'Tavsiya etilish', block: 'B08', cls: 'tavsiya', methods: ['Og‘zaki marketing', 'Sarafan marketing', 'Inbound marketing', 'Affinity marketing', 'Partizan marketing', 'Madaniy marketing'] },
];
export const ONLINE = ['Instagram', 'Telegram', 'Telegram botlar', 'YouTube', 'TikTok', 'Facebook', 'Saytlar', 'Kontekstli reklama', 'E-mail xabarnoma', 'SMS xabarnoma', 'Kunlik yangiliklar'];
export const OFFLINE = ['Banner', 'Flayer', 'Pautina', 'Tadbirlar', 'O‘quv dargohlari', 'Shtender / devorlar', 'Lightbox', 'Metro va avtobuslar', 'TV', 'Radio', 'Gazeta va jurnallar'];
export const NONE = 'Ishlatilmaydi';
export const FIELDS = [['m', 'Marketing usuli'], ['on', 'Online'], ['off', 'Offline']];
export const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

// Marketing usullari ta'rifi (shablondagi «Tarif» varag'idan)
export const METHOD_INFO = {
  'Virusli marketing': 'Aktual muammo yoki trendga aylangan yangilikdan o‘z mahsulot yoki xizmatini reklama qilishda foydalanish.',
  'Yashirin marketing': 'Mahsulot va xizmatni ommaga bildirmagan holda, yashirin reklama qilish usuli.',
  'PR marketing': 'Jamoatchilik bilan aloqalar orqali brend obro‘sini va xabardorlikni oshirish.',
  'Maqola marketingi': 'Ijtimoiy tarmoq va saytlarda mahsulot yoki xizmat haqida maqolalar joylab borish.',
  'SMM marketing': 'Ijtimoiy tarmoqlarda mahsulot yoki xizmatlarni online reklama qilish.',
  'Munosabat marketingi': 'Mijozlar bilan yaqin, uzoq muddatli aloqalar o‘rnatishga qaratilgan usul.',
  'Kontent marketing': 'Yangi mijozlarni jalb qilish va mavjudlarini saqlab qolish uchun audio, video va matnli foydali ma’lumotlar joylab borish.',
  'Ko‘rgazma marketingi': 'Mahsulot yoki xizmat xususiyatlarini ko‘rgazma va namoyishlarda ko‘rsatish.',
  'Bulutli marketing': 'Marketing materiallari mijoz va hamkorlar foydalanishi, o‘zgartirishi va ulashishi uchun onlayn taqdim etiladi.',
  'Telemarketing': 'Sotuvchi potensial mijozni telefon, yuzma-yuz yoki video aloqa orqali xaridga undaydi.',
  'CTA marketing': 'Matn, grafika va dizayn elementlari bilan trafikni lidga, lidni esa sotuvga aylantirish.',
  'Kamchilik (tanqislik) marketingi': 'Mahsulotning noyobligi, cheklangan soni yoki muddatidan foydalanib xaridni tezlashtirish.',
  'Transaksion marketing': 'Kupon, chegirma, aksiya va savdo tadbirlari orqali tez sotuvni rag‘batlantirish.',
  'Niche marketing': 'Mahsulot yoki xizmatni tor, aniq auditoriyaga sotish.',
  'To‘g‘ridan-to‘g‘ri marketing': 'Pochta, e-mail, SMS, varaqalar orqali mijoz bilan bevosita muloqot.',
  'Bepul marketing': 'Bepul mahsulot yoki xizmat taklif qilib mijozlarni jalb qilish.',
  'Gumanistik marketing': 'Inson ehtiyojlari va qadriyatlariga asoslangan marketing.',
  'Sabab marketingi': 'Mijoz aynan sizdan xarid qilishi uchun qiymatli sabab (ijtimoiy loyiha, xayriya) yaratish.',
  'Mavsumiy marketing': 'Mavsum va bayramlarga mos mahsulot yoki xizmat taklif qilish.',
  'Turli xillik marketingi': 'Madaniyat, did va ehtiyojlar farqiga qarab har bir mijoz segmentiga moslashtirilgan reja.',
  'Og‘zaki marketing': 'Ma’lumotning og‘zaki muloqot orqali odamdan odamga o‘tishi.',
  'Sarafan marketing': 'Mamnun mijozlar tavsiyasi («sarafan radiosi») orqali yangi mijozlar jalb qilish.',
  'Inbound marketing': 'Mijozlarga ularning muammolariga yechim taklif qilib, o‘zlari kelishini ta’minlash.',
  'Affinity marketing': 'Hamkor brendlar bilan o‘zaro hamkorlikda ko‘proq mijoz jalb qilish.',
  'Partizan marketing': 'Kam xarajat bilan ijodiy, kutilmagan usullarda ko‘p mijoz jalb qilish.',
  'Madaniy marketing': 'Muayyan madaniy qatlamga mansub mijozlarni ularning qadriyatlari orqali jalb qilish.',
};

export const mkey = (year, m) => `${year}-${String(m + 1).padStart(2, '0')}`;
export const cell = (cells, year, m, stage) => (cells || {})[mkey(year, m)]?.[stage] || {};

// Yil (yoki butun davr) bo'yicha eng ko'p ishlatilgan qiymat. «Ishlatilmaydi» hisobga olinmaydi; teng bo'lsa — birinchi uchragani.
export function mostUsed(cells, years, stage, field) {
  const cnt = new Map();
  for (const y of years) for (let m = 0; m < 12; m++) {
    const v = cell(cells, y, m, stage)[field];
    if (v && v !== NONE) cnt.set(v, (cnt.get(v) || 0) + 1);
  }
  let best = null, n = 0;
  cnt.forEach((c, v) => { if (c > n) { best = v; n = c; } });
  return best ? { value: best, count: n } : null;
}

// To'ldirilganlik: bitta yilda nechta katak (5 bosqich × 3 maydon × 12 oy) to'ldirilgan
export function filled(cells, year) {
  let n = 0;
  for (let m = 0; m < 12; m++) for (const s of STAGES) for (const [f] of FIELDS) if (cell(cells, year, m, s.key)[f]) n++;
  return { n, total: 12 * STAGES.length * FIELDS.length };
}

// Bir oyni boshqa oylarga nusxalash (bo'sh oylarga yoki hammasiga)
export function copyMonth(cells, year, from, onlyEmpty) {
  const src = (cells || {})[mkey(year, from)] || {};
  const out = { ...(cells || {}) };
  for (let m = 0; m < 12; m++) {
    if (m === from) continue;
    const k = mkey(year, m);
    const cur = out[k] || {};
    const next = {};
    for (const s of STAGES) {
      const a = cur[s.key] || {}, b = src[s.key] || {};
      next[s.key] = {};
      for (const [f] of FIELDS) next[s.key][f] = onlyEmpty && a[f] ? a[f] : (b[f] || a[f] || '');
    }
    out[k] = next;
  }
  return out;
}

// Ma'lum bir oydagi barcha yo'nalishlar (online + offline) — kontent reja va media reja uchun foydali ro'yxat
export function channelsOf(cells, year, m) {
  const set = new Set();
  STAGES.forEach(s => { const c = cell(cells, year, m, s.key); [c.on, c.off].forEach(v => v && v !== NONE && set.add(v)); });
  return [...set];
}
