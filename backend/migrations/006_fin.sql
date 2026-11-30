-- Moliya instrumentlari ma'lumoti: {tannarx: {fixed, items, once, amort, tax}, ...}
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS fin jsonb NOT NULL DEFAULT '{}'::jsonb;
