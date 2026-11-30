-- Platforma sozlamalari (kalit → qiymat). funnel_stages — voronka bosqichlari ro'yxati (admin sozlaydi).
CREATE TABLE IF NOT EXISTS settings (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
