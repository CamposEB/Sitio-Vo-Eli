import { json, origemOk } from '../../_lib/auth.js';
import { acesso, registrar, validarDia, semAcesso } from '../../_lib/admin.js';

// CRUD de períodos (reservas/bloqueios/promoções/datas especiais) — modelo novo.
// A tabela `periods` é criada se não existir (migration 0001 também a cria).
// Dados internos (nome do cliente etc.) nunca voltam para a API pública:
// aqui só voltam para o admin autenticado. customer_id é aceito para o
// futuro cadastro de clientes, mas o nome/telefone ficam em `customers`.

const SQL_TABELA = `CREATE TABLE IF NOT EXISTS periods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('reserved','blocked','promo','special')),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending','confirmed','cancelled')),
  start_date TEXT NOT NULL, end_date TEXT NOT NULL,
  modality TEXT, guests INTEGER, customer_id INTEGER REFERENCES customers(id),
  label TEXT, price_cents INTEGER, discount_percent INTEGER, internal_notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)`;
const SQL_INDICE = 'CREATE INDEX IF NOT EXISTS idx_periods_dates ON periods(start_date, end_date)';

const SQL_CLIENTES = `CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT, email TEXT, notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`;

const garantirTabela = async (env) => {
  await env.DB.prepare(SQL_CLIENTES).run();
  await env.DB.prepare(SQL_TABELA).run();
  await env.DB.prepare(SQL_INDICE).run();
};

const texto = (v, max) => String(v ?? '').trim().slice(0, max);

function validar(body) {
  const kind = String(body.kind || '');
  if (!['reserved', 'blocked', 'promo', 'special'].includes(kind)) return null;
  const inicio = String(body.start_date || '');
  const fim = String(body.end_date || '');
  if (!validarDia(inicio) || !validarDia(fim) || fim < inicio) return null;
  if ((new Date(fim + 'T00:00:00Z') - new Date(inicio + 'T00:00:00Z')) / 864e5 > 92) return null;
  const desconto = body.discount_percent == null || body.discount_percent === '' ? null : Number(body.discount_percent);
  if (desconto !== null && (!Number.isInteger(desconto) || desconto < 0 || desconto > 90)) return null;
  const preco = body.price_cents == null || body.price_cents === '' ? null : Number(body.price_cents);
  if (preco !== null && (!Number.isInteger(preco) || preco < 0)) return null;
  const convidados = body.guests == null || body.guests === '' ? null : Number(body.guests);
  if (convidados !== null && (!Number.isInteger(convidados) || convidados < 1 || convidados > 200)) return null;
  const status = String(body.status || 'confirmed');
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) return null;
  return {
    kind, inicio, fim,
    modality: texto(body.modality, 60) || null,
    guests: convidados,
    label: texto(body.label, 80) || null,
    price_cents: preco,
    discount_percent: desconto,
    internal_notes: texto(body.internal_notes, 500) || null,
    status
  };
}

export async function onRequestGet({ request, env }) {
  if (!(await acesso(request, env))) return semAcesso();
  await garantirTabela(env);
  const { results } = await env.DB.prepare(
    'SELECT * FROM periods ORDER BY start_date DESC, id DESC LIMIT 200'
  ).all();
  return json({ periodos: results });
}

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  await garantirTabela(env);
  let body = {};
  try { body = await request.json(); } catch {}
  const p = validar(body);
  if (!p) return json({ erro: 'Dados inválidos. Confira tipo, datas e desconto (0–90%).' }, 400);
  const r = await env.DB.prepare(
    `INSERT INTO periods (kind, status, start_date, end_date, modality, guests, label, price_cents, discount_percent, internal_notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(p.kind, p.status, p.inicio, p.fim, p.modality, p.guests, p.label, p.price_cents, p.discount_percent, p.internal_notes).run();
  await registrar(env, usuario, 'periodo', r.meta.last_row_id, 'criar', null, p);
  return json({ ok: true, id: r.meta.last_row_id });
}

export async function onRequestDelete({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  await garantirTabela(env);
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return json({ erro: 'ID inválido.' }, 400);
  const antes = await env.DB.prepare('SELECT * FROM periods WHERE id = ?').bind(id).first();
  await env.DB.prepare('DELETE FROM periods WHERE id = ?').bind(id).run();
  await registrar(env, usuario, 'periodo', id, 'excluir', antes || null, null);
  return json({ ok: true });
}
