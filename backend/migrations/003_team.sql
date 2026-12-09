-- Jamoa tizimi: foydalanuvchilar, rollar, biznesga biriktirish, pul taqsimoti, egaga havola, savollar muharriri.
-- Fayl har ishga tushishda bajariladi — hammasi idempotent.

-- Foydalanuvchilar. role — platformadagi umumiy rol:
--   admin (login/parol, savollar), rahbar (hammasi), yordamchi (rahbar bergan huquqlar), xodim (faqat biriktirilgan bizneslar)
CREATE TABLE IF NOT EXISTS users (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  login       text NOT NULL,
  name        text NOT NULL,
  pass_hash   text NOT NULL,
  role        text NOT NULL CHECK (role IN ('admin', 'rahbar', 'yordamchi', 'pm', 'pm_yordamchi', 'shogird', 'xodim')),
  dirs        jsonb NOT NULL DEFAULT '[]'::jsonb,  -- yordamchi yo'nalishlari (bo'sh = hammasi)
  perms       jsonb NOT NULL DEFAULT '[]'::jsonb,  -- yordamchiga berilgan huquqlar
  active      boolean NOT NULL DEFAULT true,
  must_change boolean NOT NULL DEFAULT false,      -- birinchi kirishda parolni almashtirishi shart
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_login_uq ON users (lower(login));
-- pm / pm_yordamchi / shogird — xodimning lavozimi: huquqlari «xodim» bilan bir xil (faqat biriktirilgan bizneslar),
-- biznesga biriktirilganda shu rol avtomatik taklif qilinadi.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'rahbar', 'yordamchi', 'pm', 'pm_yordamchi', 'shogird', 'xodim', 'ega')); -- ro'yxat 010 bilan bir xil: migratsiyalar har ishga tushishda qayta bajariladi

CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);

-- Biznes (diagnostika) jamoasi. blocks: NULL = barcha bloklar; {"cjm":["B01"],"ejm":[]} = faqat shu bloklar
CREATE TABLE IF NOT EXISTS members (
  diag_id uuid NOT NULL REFERENCES diagnostics(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role    text NOT NULL CHECK (role IN ('pm', 'pm_yordamchi', 'shogird')),
  blocks  jsonb,
  PRIMARY KEY (diag_id, user_id)
);

ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS prices jsonb NOT NULL DEFAULT '{}'::jsonb;    -- {"cjm:SRV_X": narx} — rahbar qo'lda yozgan narxlar
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS contract jsonb NOT NULL DEFAULT '{}'::jsonb;  -- {signed, date, amount, note}
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS share_token text;                             -- biznes egasi uchun maxfiy havola
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS created_by uuid;
CREATE UNIQUE INDEX IF NOT EXISTS diagnostics_share_uq ON diagnostics (share_token) WHERE share_token IS NOT NULL;

-- Pul taqsimoti: rahbar har bir odamga qiladigan ishi uchun summani qo'lda yozadi
CREATE TABLE IF NOT EXISTS payouts (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diag_id    uuid NOT NULL REFERENCES diagnostics(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dir        text NOT NULL DEFAULT '',
  work       text NOT NULL DEFAULT '',
  amount     numeric NOT NULL DEFAULT 0,
  paid       boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payouts_diag_ix ON payouts (diag_id);

-- Ish yo'nalishlari (rahbar kengaytira oladi)
CREATE TABLE IF NOT EXISTS directions (
  key  text PRIMARY KEY,
  name text NOT NULL,
  sort int NOT NULL DEFAULT 0
);
INSERT INTO directions (key, name, sort) VALUES
  ('marketing', 'Marketing', 1), ('sotuv', 'Sotuv', 2), ('moliya', 'Moliya', 3),
  ('hr', 'HR', 4), ('boshqaruv', 'Boshqaruv', 5), ('product', 'Product', 6), ('ai', 'AI', 7)
ON CONFLICT (key) DO NOTHING;

-- O'sish progressi: kuniga bitta surat (ballar)
CREATE TABLE IF NOT EXISTS snapshots (
  diag_id uuid NOT NULL REFERENCES diagnostics(id) ON DELETE CASCADE,
  day     date NOT NULL,
  data    jsonb NOT NULL,
  PRIMARY KEY (diag_id, day)
);

-- O'zgarishlar tarixi (bir foydalanuvchining ketma-ket saqlashlari bitta qatorga yig'iladi)
CREATE TABLE IF NOT EXISTS history (
  id       bigserial PRIMARY KEY,
  diag_id  uuid NOT NULL REFERENCES diagnostics(id) ON DELETE CASCADE,
  user_id  uuid REFERENCES users(id) ON DELETE SET NULL,
  at       timestamptz NOT NULL DEFAULT now(),
  answers  int NOT NULL DEFAULT 0,
  what     text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS history_diag_ix ON history (diag_id, at DESC);

-- Savollar muharriri: kod ichidagi savollar ustiga qo'yiladigan o'zgarishlar (yaratilish tartibida qo'llanadi)
--   op: edit (savol matni/og'irligi), addq (yangi savol), addsub (yangi kichik blok), addblock (yangi blok)
CREATE TABLE IF NOT EXISTS q_overrides (
  id         bigserial PRIMARY KEY,
  kind       text NOT NULL CHECK (kind IN ('cjm', 'ejm')),
  op         text NOT NULL CHECK (op IN ('edit', 'addq', 'addsub', 'addblock')),
  loc        jsonb NOT NULL DEFAULT '{}'::jsonb,
  data       jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
