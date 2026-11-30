-- Soha bo'yicha konversiya ko'rsatkichlari (foizda).
-- key: o'tish kiradigan bosqich — kliklar (ko'rgan → kirgan), qiziqish, murojaat,
--      diagnostika (murojaat → tashrif), shartnoma (tashrif → shartnoma),
--      qayta (qolish, mavjud mijozlardan), tavsiya (oyiga, mavjud mijozlar ulushi).
CREATE TABLE IF NOT EXISTS benchmarks (
  industry   text NOT NULL,
  key        text NOT NULL,
  past       numeric NOT NULL,
  ortacha    numeric NOT NULL,
  yaxshi     numeric NOT NULL,
  ship       numeric NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (industry, key)
);

-- Boshlang'ich (taxminiy) qiymatlar: rasmiy statistika emas, bozor amaliyotiga asoslangan.
-- Mavjud qatorlar o'zgartirilmaydi (admin tahrirlari saqlanadi).
INSERT INTO benchmarks (industry, key, past, ortacha, yaxshi, ship)
SELECT i.industry, v.key, v.past, v.ortacha, v.yaxshi, v.ship
FROM (VALUES ('oquv'), ('universal')) AS i(industry)
CROSS JOIN (VALUES
  ('kliklar',      1,   2,   3,  5),
  ('qiziqish',    15,  25,  35, 45),
  ('murojaat',    20,  30,  40, 50),
  ('diagnostika', 15,  30,  45, 60),
  ('shartnoma',   20,  30,  40, 55),
  ('qayta',       75,  85,  92, 97),
  ('tavsiya',    0.5, 1.5,   3,  5)
) AS v(key, past, ortacha, yaxshi, ship)
ON CONFLICT (industry, key) DO NOTHING;
