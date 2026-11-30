-- Diagnostikalar
CREATE TABLE IF NOT EXISTS diagnostics (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  cjm        jsonb NOT NULL DEFAULT '{}'::jsonb,   -- CJM audit holati: {profile, ind, ans, services, discount}
  ejm        jsonb NOT NULL DEFAULT '{}'::jsonb,   -- EJM audit holati (xuddi shu tuzilma)
  funnel     jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {vals, labels, students, capacity, price, adBudget, target}
  sim        jsonb NOT NULL DEFAULT '{}'::jsonb,   -- dashboarddagi simulyatsiya: {cjm:{qid:v}, ejm:{qid:v}, adBudget}
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS diagnostics_name_uq ON diagnostics (lower(name));
