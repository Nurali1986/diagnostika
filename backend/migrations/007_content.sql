-- Kontent reja (Marketing). kind: plan — rejadagi kontent, idea — g'oyalar banki.
-- mkt: {content: {plan: {'2026-11': {Tanilish: 15, ...}}}} — oylik kontent strategiyasi (maqsadlar bo'yicha reja soni)
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS mkt jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS content_items (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diag_id    uuid NOT NULL REFERENCES diagnostics(id) ON DELETE CASCADE,
  kind       text NOT NULL DEFAULT 'plan' CHECK (kind IN ('plan', 'idea')),
  day        date,                         -- e'lon qilinadigan sana
  time       text NOT NULL DEFAULT '',     -- vaqti (masalan 19:00)
  goal       text NOT NULL DEFAULT '',     -- maqsadi: Tanilish / Ishonch / Sotuv / Qayta sotuv / Tavsiya
  ctype      text NOT NULL DEFAULT '',     -- kontent turi
  vtype      text NOT NULL DEFAULT '',     -- video turi
  format     text NOT NULL DEFAULT '',
  status     text NOT NULL DEFAULT '',     -- holati
  title      text NOT NULL DEFAULT '',     -- video nomi
  hook       text NOT NULL DEFAULT '',
  script     text NOT NULL DEFAULT '',     -- ssenariy (g'oyada: kontent nima haqida)
  cta        text NOT NULL DEFAULT '',
  ref        text NOT NULL DEFAULT '',     -- namuna (reference) havolasi
  link       text NOT NULL DEFAULT '',     -- e'lon qilingan post havolasi
  owner      text NOT NULL DEFAULT '',     -- mas'ul
  score      numeric,                      -- ball / baho
  views      numeric,                      -- ko'rishlar
  comments   numeric,                      -- kommentlar
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS content_diag_ix ON content_items (diag_id, kind, day);
