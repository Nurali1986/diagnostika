// Dashboard panellaridagi elementlar. qid — holatni belgilovchi asosiy savol;
// ustiga bosilganda shu savol joylashgan sub-blokning barcha mezonlari modalda ochiladi.
export const FRONTEND_ITEMS = [
  { label: 'Instagram sahifasi', icon: '📸', qid: 'B03-2-0' },
  { label: 'Veb-sayt', icon: '🌐', qid: 'B03-4-0' },
  { label: 'YouTube kanali', icon: '▶️', qid: 'B03-6-0' },
  { label: 'Telegram bot', icon: '✈️', qid: 'B03-3-5' },
  { label: 'Google Maps', icon: '📍', qid: 'B03-5-0' },
  { label: 'Portfolio (katalog)', icon: '📋', qid: 'B04-0-4' },
  { label: 'Mijozlar fikrlari (izohlar)', icon: '💬', qid: 'B04-0-0' },
  { label: 'Reklama e’lonlari (Meta/Google)', icon: '📢', qid: 'B03-7-0' },
  { label: 'Jamoa va ekspertlar ma’lumoti', icon: '👥', qid: 'B04-1-0' },
  { label: 'Ekspertlarning tashqi chiqishlari', icon: '📰', qid: 'B04-1-5' },
];

export const BACKEND_ITEMS = [
  { label: 'Marketing strategiyasi', icon: '🧭', qid: 'B03-0-0' },
  { label: 'Kontent reja', icon: '📅', qid: 'B03-2-8' },
  { label: 'Media reja', icon: '📋', qid: 'B03-7-2' },
  { label: 'Reklama byudjeti', icon: '💰', qid: 'B03-7-1' },
  { label: 'Lidlarni qabul qilish', icon: '📥', qid: 'B05-0-0' },
  { label: 'CRM', icon: '🗃️', qid: 'B05-1-0' },
  { label: 'Sotuv skripti', icon: '📞', qid: 'B05-2-0' },
  { label: 'Lidlarni CRMga kiritish', icon: '👤', qid: 'B05-1-1' },
  { label: 'Follow-up standarti', icon: '⏰', qid: 'B05-3-2' },
  { label: 'Servis jarayoni (SOP)', icon: '⚙️', qid: 'B09-0-0' },
  { label: 'Sotuv hisobotlari', icon: '📈', qid: 'B05-4-1' },
  { label: 'Mijozlar bazasi', icon: '📇', qid: 'B07-0-0' },
  { label: 'Qayta sotuv mexanikasi', icon: '🔁', qid: 'B07-1-0' },
  { label: 'Mijoz yo‘qotish (churn) va LTV', icon: '📉', qid: 'B07-2-0' },
  { label: 'Mijoz so‘rovnomasi (NPS)', icon: '📊', qid: 'B08-0-0' },
  { label: 'Tavsiya dasturi', icon: '🎁', qid: 'B08-0-1' },
  { label: 'Tavsiya uchun bonus tizimi', icon: '🏆', qid: 'B08-0-2' },
  { label: 'Mijoz portreti (ICP)', icon: '🎯', qid: 'B03-1-0' },
  { label: 'CJM hujjati', icon: '🗺️', qid: 'B06-0-0' },
  { label: 'Mijozlar tahlili', icon: '📊', qid: 'B03-1-1' },
  { label: 'Raqobatchilar tahlili', icon: '🔭', qid: 'B03-1-4' },
  { label: 'Bozor segmentatsiyasi', icon: '🔍', qid: 'B03-1-3' },
  { label: 'Mijoz tajribasi bosqichlari', icon: '🧭', qid: 'B06-1-0' },
  { label: 'Sifat nazorati', icon: '✅', qid: 'B09-1-0' },
  { label: 'Omnikanal muloqot', icon: '💬', qid: 'B11-2-0' },
];

// O'rta ustundagi ko'rsatkichlar (CJM bloklari). key — voronka bosqichlari guruhi (STAGES.group)
export const SCORE_TILES = [
  { key: 'tanilish', label: 'Tanilish', block: 'B03' },
  { key: 'ishonch', label: 'Ishonch', block: 'B04' },
  { key: 'sotuv', label: 'Sotuv', block: 'B05' },
  { key: 'qayta', label: 'Qayta sotuv', block: 'B07' },
  { key: 'tavsiya', label: 'Tavsiya', block: 'B08' },
];
