-- Biznes egalarining so'rovlari: konsultatsiyaga yozilish va tarif o'zgartirish (ism, telefon, manzil bilan)
CREATE TABLE IF NOT EXISTS requests (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diag_id    uuid REFERENCES diagnostics(id) ON DELETE CASCADE,
  user_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  kind       text NOT NULL CHECK (kind IN ('consult', 'tier')),
  tier       text,
  from_tier  text,
  name       text NOT NULL,
  phone      text NOT NULL,
  address    text NOT NULL DEFAULT '',
  note       text NOT NULL DEFAULT '',
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'done')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE requests ADD COLUMN IF NOT EXISTS from_tier text;
CREATE INDEX IF NOT EXISTS requests_created_idx ON requests (created_at DESC);
