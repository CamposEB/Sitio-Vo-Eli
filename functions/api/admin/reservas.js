import { json, origemOk } from '../../_lib/auth.js';
import { acesso, registrar, validarDia, semAcesso } from '../../_lib/admin.js';

const campos = ['nome', 'whatsapp', 'pessoas', 'ocasiao', 'inicio', 'fim', 'valor_total', 'forma_pagamento', 'status', 'valor_entrada', 'valor_pago', 'vencimento_saldo'];
const hoje = () => new Date().toISOString();
const texto = (v, max) => String(v || '').trim().slice(0, max);
const csv = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};

function validar(body) {
  const b = {};
  for (const nome of campos) b[nome] = body[nome];
  b.nome = texto(b.nome, 100);
  b.whatsapp = String(b.whatsapp || '').replace(/\D/g, '').slice(0, 15);
  b.pessoas = Number(b.pessoas);
  b.ocasiao = texto(b.ocasiao, 160);
  b.forma_pagamento = texto(b.forma_pagamento, 50);
  b.status = String(b.status || 'pre-reserva');
  b.valor_total = Number(b.valor_total);
  b.valor_entrada = Number(b.valor_entrada ?? 105000);
  b.valor_pago = Number(b.valor_pago ?? 0);
  if (b.vencimento_saldo && !validarDia(b.vencimento_saldo)) return null;
  if (
    b.nome.length < 2 || b.whatsapp.length < 10 || b.whatsapp.length > 15 ||
    !Number.isInteger(b.pessoas) || b.pessoas < 1 || b.pessoas > 60 ||
    !validarDia(b.inicio) || !validarDia(b.fim) || b.fim < b.inicio ||
    (new Date(b.fim + 'T00:00:00Z') - new Date(b.inicio + 'T00:00:00Z')) / 864e5 > 92 ||
    !Number.isInteger(b.valor_total) || b.valor_total < 0 ||
    !Number.isInteger(b.valor_entrada) || b.valor_entrada < 0 ||
    !Number.isInteger(b.valor_pago) || b.valor_pago < 0 ||
    b.valor_pago > b.valor_total ||
    !['pre-reserva', 'confirmada', 'cancelada'].includes(b.status) ||
    !b.forma_pagamento || !b.vencimento_saldo
  ) return null;
  return b;
}

async function verificarDisponibilidade(env, b, ignorarId = '') {
  const conflito = await env.DB.prepare(
    `SELECT id FROM reservas
     WHERE id != ? AND inicio <= ? AND fim >= ?
       AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?))
     LIMIT 1`
  ).bind(ignorarId, b.fim, b.inicio, Date.now()).first();
  if (conflito) return false;
  const manual = await env.DB.prepare(
    'SELECT data FROM datas_ocupadas WHERE data >= ? AND data <= ? LIMIT 1'
  ).bind(b.inicio, b.fim).first();
  return !manual;
}

async function todas(env) {
  return (await env.DB.prepare('SELECT * FROM reservas ORDER BY inicio DESC, criado_em DESC').all()).results;
}

export async function onRequestGet({ request, env }) {
  if (!(await acesso(request, env))) return semAcesso();
  const url = new URL(request.url);
  if (url.searchParams.get('export') === 'csv') {
    const linhas = [['Nome', 'WhatsApp', 'Pessoas', 'Ocasião', 'Entrada', 'Saída', 'Valor combinado', 'Forma de pagamento', 'Status', 'Entrada prevista', 'Pago', 'Saldo', 'Vencimento saldo']];
    for (const r of await todas(env)) {
      linhas.push([r.nome, r.whatsapp, r.pessoas, r.ocasiao, r.inicio, r.fim, (r.valor_total / 100).toFixed(2), r.forma_pagamento, r.status, (r.valor_entrada / 100).toFixed(2), (r.valor_pago / 100).toFixed(2), ((r.valor_total - r.valor_pago) / 100).toFixed(2), r.vencimento_saldo]);
    }
    const conteudo = '\uFEFF' + linhas.map((linha) => linha.map(csv).join(';')).join('\r\n');
    return new Response(conteudo, { headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="reservas-sitio-vo-eli.csv"',
      'cache-control': 'no-store'
    } });
  }
  const mes = url.searchParams.get('mes') || '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return json({ erro: 'Mês inválido.' }, 400);
  const primeiro = mes + '-01';
  const ultimo = mes + '-31';
  const reservas = await env.DB.prepare(
    `SELECT *, CASE WHEN status = 'pre-reserva' AND expira_em <= ? THEN 'expirada' ELSE status END AS status_atual
     FROM reservas WHERE inicio <= ? AND fim >= ? ORDER BY inicio, criado_em`
  ).bind(Date.now(), ultimo, primeiro).all();
  const ano = mes.slice(0, 4);
  const financeiro = await env.DB.prepare(
    `SELECT COUNT(*) AS quantidade, COALESCE(SUM(valor_total), 0) AS receita,
      COALESCE(SUM(valor_pago), 0) AS recebido,
      COALESCE(SUM(valor_total - valor_pago), 0) AS a_receber
     FROM reservas WHERE status = 'confirmada' AND substr(inicio, 1, 4) = ? AND substr(inicio, 6, 2) = ?`
  ).bind(ano, mes.slice(5, 7)).first();
  const anual = await env.DB.prepare(
    `SELECT COUNT(*) AS quantidade, COALESCE(SUM(valor_total), 0) AS receita,
      COALESCE(SUM(valor_pago), 0) AS recebido,
      COALESCE(SUM(valor_total - valor_pago), 0) AS a_receber
     FROM reservas WHERE status = 'confirmada' AND substr(inicio, 1, 4) = ?`
  ).bind(ano).first();
  const alertas = await env.DB.prepare(
    `SELECT id, nome, whatsapp, valor_total, valor_pago, vencimento_saldo FROM reservas
     WHERE status = 'confirmada' AND valor_pago < valor_total
       AND vencimento_saldo <= ? ORDER BY vencimento_saldo`
  ).bind(new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)).all();
  return json({ reservas: reservas.results, financeiro, anual, alertas: alertas.results });
}

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  let body = {};
  try { body = await request.json(); } catch {}
  const b = validar(body);
  if (!b) return json({ erro: 'Confira os dados da reserva. Valores monetários devem ser enviados em centavos.' }, 400);
  if (b.status !== 'cancelada' && !(await verificarDisponibilidade(env, b))) {
    return json({ erro: 'Este período não está disponível.' }, 409);
  }
  const id = crypto.randomUUID();
  const agora = Date.now();
  const expira = b.status === 'pre-reserva' ? agora + 48 * 60 * 60 * 1000 : null;
  const registro = { ...b, id, expira_em: expira, criado_em: hoje(), atualizado_em: hoje() };
  await env.DB.prepare(
    `INSERT INTO reservas
     (id,nome,whatsapp,pessoas,ocasiao,inicio,fim,valor_total,forma_pagamento,status,valor_entrada,valor_pago,vencimento_saldo,expira_em,criado_em,atualizado_em)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    registro.id, registro.nome, registro.whatsapp, registro.pessoas, registro.ocasiao, registro.inicio, registro.fim,
    registro.valor_total, registro.forma_pagamento, registro.status, registro.valor_entrada, registro.valor_pago,
    registro.vencimento_saldo, registro.expira_em, registro.criado_em, registro.atualizado_em
  ).run();
  await registrar(env, usuario, 'reserva', id, 'criada', null, registro);
  return json({ ok: true, reserva: registro }, 201);
}

export async function onRequestPut({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  let body = {};
  try { body = await request.json(); } catch {}
  const id = texto(body.id, 80);
  const antes = await env.DB.prepare('SELECT * FROM reservas WHERE id = ?').bind(id).first();
  if (!antes) return json({ erro: 'Reserva não encontrada.' }, 404);
  const b = validar({ ...antes, ...body });
  if (!b) return json({ erro: 'Confira os dados da reserva. Valores monetários devem ser enviados em centavos.' }, 400);
  if (b.status !== 'cancelada' && !(await verificarDisponibilidade(env, b, id))) {
    return json({ erro: 'Este período não está disponível.' }, 409);
  }
  const expira = b.status === 'pre-reserva'
    ? (antes.status === 'pre-reserva' && antes.expira_em > Date.now() ? antes.expira_em : Date.now() + 48 * 60 * 60 * 1000)
    : null;
  const depois = { ...b, id, expira_em: expira, criado_em: antes.criado_em, atualizado_em: hoje() };
  await env.DB.prepare(
    `UPDATE reservas SET nome=?,whatsapp=?,pessoas=?,ocasiao=?,inicio=?,fim=?,valor_total=?,forma_pagamento=?,status=?,
     valor_entrada=?,valor_pago=?,vencimento_saldo=?,expira_em=?,atualizado_em=? WHERE id=?`
  ).bind(
    depois.nome, depois.whatsapp, depois.pessoas, depois.ocasiao, depois.inicio, depois.fim, depois.valor_total,
    depois.forma_pagamento, depois.status, depois.valor_entrada, depois.valor_pago, depois.vencimento_saldo,
    depois.expira_em, depois.atualizado_em, id
  ).run();
  await registrar(env, usuario, 'reserva', id, 'atualizada', antes, depois);
  return json({ ok: true, reserva: depois });
}
