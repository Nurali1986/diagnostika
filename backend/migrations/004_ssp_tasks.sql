-- SSP jadvali (reja/fakt ko'rsatkichlari) va Loyiha boshqaruvi (vazifalar, Gantt). Idempotent.

-- ssp: {start, months, rows:[{id, dept, name, key, plan:[oy1, oy2, ...]}]} — jadval tuzilishi va oylik reja
-- pm:  {people:[ism, ...]} — loyiha boshqaruvi sozlamalari (platformada hisobi yo'q ijrochilar, masalan mijoz xodimlari)
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS ssp jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS pm jsonb NOT NULL DEFAULT '{}'::jsonb;

-- SSP fakt: har bir ko'rsatkich uchun kunlik haqiqiy son (katakma-katak saqlanadi — bir vaqtda kiritish xavfsiz)
CREATE TABLE IF NOT EXISTS ssp_facts (
  diag_id uuid NOT NULL REFERENCES diagnostics(id) ON DELETE CASCADE,
  row_id  text NOT NULL,
  day     date NOT NULL,
  value   numeric NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (diag_id, row_id, day)
);

-- Vazifalar («Kunlik Gantt» varag'i). r/a/c/i — RACI: Bajaruvchi, Mas'ul, Tasdiqlovchi, Maslahat (ismlar).
CREATE TABLE IF NOT EXISTS tasks (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diag_id    uuid NOT NULL REFERENCES diagnostics(id) ON DELETE CASCADE,
  sort       double precision NOT NULL DEFAULT 0,
  title      text NOT NULL,
  dir        text NOT NULL DEFAULT '',
  r          text NOT NULL DEFAULT '',
  a          text NOT NULL DEFAULT '',
  c          text NOT NULL DEFAULT '',
  i          text NOT NULL DEFAULT '',
  start_day  date,
  end_day    date,
  status     text NOT NULL DEFAULT 'Reja' CHECK (status IN ('Reja', 'Jarayonda', 'Tekshiruvda', 'Tayyor')),
  weight     int,                 -- muhimlik 1–5
  note       text NOT NULL DEFAULT '',
  link       text NOT NULL DEFAULT '',
  done_day   date,                -- «Tayyor» bo'lgan sana
  src        text,                -- diagnostikadan yaratilgan bo'lsa manbasi (takror yaratilmasligi uchun)
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS tasks_diag_ix ON tasks (diag_id, sort);
CREATE UNIQUE INDEX IF NOT EXISTS tasks_src_uq ON tasks (diag_id, src) WHERE src IS NOT NULL;
