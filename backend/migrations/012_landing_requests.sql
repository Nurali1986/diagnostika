-- Bosh sahifadan (landing) kelgan arizalar: biznes nomi, oylik aylanma va manba
ALTER TABLE requests ADD COLUMN IF NOT EXISTS business text NOT NULL DEFAULT '';
ALTER TABLE requests ADD COLUMN IF NOT EXISTS revenue  text NOT NULL DEFAULT '';
ALTER TABLE requests ADD COLUMN IF NOT EXISTS source   text NOT NULL DEFAULT 'platform';
