-- Biznes egalari uchun: ochiq ro'yxatdan o'tish, «ega» roli, diagnostika tariflari.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'rahbar', 'yordamchi', 'pm', 'pm_yordamchi', 'shogird', 'xodim', 'ega'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text;

ALTER TABLE members DROP CONSTRAINT IF EXISTS members_role_check;
ALTER TABLE members ADD CONSTRAINT members_role_check CHECK (role IN ('pm', 'pm_yordamchi', 'shogird', 'kuzatuvchi', 'egasi'));

-- tier: free | standart | toliq | premium; NULL — tarifsiz (konsalting jamoasi yaratgan, barcha savollar)
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS tier text;
ALTER TABLE diagnostics ADD COLUMN IF NOT EXISTS tier_request jsonb;  -- {tier, at, user_id, name, phone} — ega yuborgan so'rov

-- Biznes nomi endi har bir yaratuvchi doirasida takrorlanmaydi (turli egalarda bir xil nom bo'lishi mumkin)
DROP INDEX IF EXISTS diagnostics_name_uq;
CREATE UNIQUE INDEX IF NOT EXISTS diagnostics_owner_name_uq ON diagnostics (coalesce(created_by, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));
