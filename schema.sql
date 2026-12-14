CREATE TABLE IF NOT EXISTS datas_ocupadas (data TEXT PRIMARY KEY, nota TEXT) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS tentativas (chave TEXT PRIMARY KEY, n INTEGER NOT NULL, ate INTEGER NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS configuracoes (chave TEXT PRIMARY KEY, valor TEXT NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS usuarios (
  usuario TEXT PRIMARY KEY,
  senha_hash TEXT NOT NULL,
  papel TEXT NOT NULL DEFAULT 'admin',
  criado_em TEXT NOT NULL
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS reservas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  pessoas INTEGER NOT NULL,
  ocasiao TEXT NOT NULL DEFAULT '',
  inicio TEXT NOT NULL,
  fim TEXT NOT NULL,
  valor_total INTEGER NOT NULL,
  forma_pagamento TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pre-reserva', 'confirmada', 'cancelada')),
  valor_entrada INTEGER NOT NULL DEFAULT 105000,
  valor_pago INTEGER NOT NULL DEFAULT 0,
  vencimento_saldo TEXT NOT NULL,
  expira_em INTEGER,
  criado_em TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reservas_datas ON reservas (inicio, fim, status, expira_em);
CREATE TABLE IF NOT EXISTS precos (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  valor INTEGER NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  data_inicio TEXT,
  data_fim TEXT,
  ordem INTEGER NOT NULL DEFAULT 0,
  ativo INTEGER NOT NULL DEFAULT 1
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS historico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario TEXT NOT NULL,
  entidade TEXT NOT NULL,
  entidade_id TEXT NOT NULL,
  acao TEXT NOT NULL,
  antes TEXT,
  depois TEXT,
  criado_em TEXT NOT NULL,
  desfeito_em TEXT
);
INSERT OR IGNORE INTO precos (id,titulo,valor,descricao,ordem) VALUES
  ('pix-vista','Pix à vista',280000,'Pagamento de 100% na assinatura do contrato.',1),
  ('pix-parcelado','Pix parcelado',350000,'50% no contrato e 50% até 30 dias antes da entrada.',2),
  ('cartao','Cartão de crédito',300000,'Até 3x sem juros ou até 18x com juros da máquina. Pode dividir em mais de um cartão.',3),
  ('entrada','Reserva com entrada',350000,'R$ 1.050 no contrato e R$ 2.450 até 14 dias antes da entrada, por Pix ou cartão. A entrada reserva a data e não é reembolsável em caso de cancelamento.',4);