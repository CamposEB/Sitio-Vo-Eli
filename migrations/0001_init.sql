-- Sítio Vô Eli & Vovó Niltinha — migration aditiva 0001
-- NÃO altera as tabelas existentes (datas_ocupadas, reservas, precos,
-- usuarios, configuracoes, historico, tentativas), que o painel atual já usa.
-- Adiciona as tabelas do novo modelo (periods/settings/prices/customers)
-- para promoções, datas especiais, avisos e textos editáveis.
-- As functions garantem periods/settings com CREATE TABLE IF NOT EXISTS,
-- então esta migration é uma formalização versionada (fonte da verdade).
-- Aplicar: npx wrangler d1 execute sitio-vo-eli --remote --file=migrations/0001_init.sql
-- Local:   npx wrangler d1 execute sitio-vo-eli --local  --file=migrations/0001_init.sql

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT, email TEXT, notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS periods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('reserved','blocked','promo','special')),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending','confirmed','cancelled')),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  modality TEXT,
  guests INTEGER,
  customer_id INTEGER REFERENCES customers(id),
  label TEXT,
  price_cents INTEGER,
  discount_percent INTEGER,
  internal_notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_periods_dates ON periods(start_date, end_date);

CREATE TABLE IF NOT EXISTS prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  modality TEXT NOT NULL, weekday INTEGER,
  valid_from TEXT, valid_to TEXT, price_cents INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- Futuro (não criadas agora; arquitetura preparada):
-- payments(period_id, amount_cents, due_date, paid_at, method)
-- contracts(period_id, pdf_url, signed_at)
-- automations(period_id, type, send_at, sent_at)
