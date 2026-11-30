-- Xizmatlarning standart narxi (barcha bizneslar uchun). Kalit: «cjm:SRV_X» / «ejm:SRV_X».
-- Qator bo'lmasa — dastur ichidagi boshlang'ich narx ishlatiladi. Biznesga xos narx esa diagnostics.prices da.
CREATE TABLE IF NOT EXISTS service_prices (
  key        text PRIMARY KEY,
  price      numeric NOT NULL,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
