import { json, sessaoValida, origemOk, usuarioSessao } from '../../_lib/auth.js';
import { registrar } from '../../_lib/admin.js';

const diaValido = (s) => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const valor = new Date(s + 'T00:00:00Z');
  return Number.isFinite(valor.getTime()) && valor.toISOString().slice(0, 10) === s;
};

export async function onRequestGet({ request, env }) {
  if (!(await sessaoValida(request, env))) return json({ erro: 'Não autorizado' }, 401);
  const mes = new URL(request.url).searchParams.get('mes') || '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return json({ erro: 'Mês inválido' }, 400);
  const { results } = await env.DB.prepare(
    'SELECT data, nota FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data'
  ).bind(mes + '-01', mes + '-31').all();
  const reservas = await env.DB.prepare(
    `SELECT id, nome, inicio, fim, status, expira_em FROM reservas
     WHERE inicio <= ? AND fim >= ?
       AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?))`
  ).bind(mes + '-31', mes + '-01', Date.now()).all();
  const dias = new Map(results.map((r) => [r.data, r.nota || '']));
  for (const r of reservas.results) {
    const inicio = r.inicio < mes + '-01' ? mes + '-01' : r.inicio;
    const fim = r.fim > mes + '-31' ? mes + '-31' : r.fim;
    for (let d = new Date(inicio + 'T00:00:00Z'); d.toISOString().slice(0, 10) <= fim; d.setUTCDate(d.getUTCDate() + 1)) {
      dias.set(d.toISOString().slice(0, 10), `${r.nome} (${r.status})`);
    }
  }
  return json({ mes, ocupadas: [...dias].map(([data, nota]) => ({ data, nota })).sort((a, b) => a.data.localeCompare(b.data)) });
}

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  if (!(await sessaoValida(request, env))) return json({ erro: 'Não autorizado' }, 401);
  let b = {};
  try { b = await request.json(); } catch {}
  const { de, ate, acao } = b;
  const nota = String(b.nota || '').trim().slice(0, 60);
  if (!diaValido(de) || !diaValido(ate) || ate < de || !['ocupar', 'liberar'].includes(acao)) {
    return json({ erro: 'Dados inválidos.' }, 400);
  }
  const dias = [];
  for (let d = new Date(de + 'T00:00:00Z'); d.toISOString().slice(0, 10) <= ate; d.setUTCDate(d.getUTCDate() + 1)) {
    dias.push(d.toISOString().slice(0, 10));
    if (dias.length > 93) return json({ erro: 'Período máximo: 93 dias.' }, 400);
  }
  const conflito = await env.DB.prepare(
    `SELECT id FROM reservas WHERE inicio <= ? AND fim >= ?
     AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?)) LIMIT 1`
  ).bind(ate, de, Date.now()).first();
  if (conflito) return json({ erro: 'Este período pertence a uma reserva. Altere ou cancele a reserva no painel.' }, 409);
  const anteriores = (await env.DB.prepare(
    'SELECT data, nota FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data'
  ).bind(de, ate).all()).results;
  const sql = acao === 'ocupar'
    ? 'INSERT OR REPLACE INTO datas_ocupadas (data, nota) VALUES (?, ?)'
    : 'DELETE FROM datas_ocupadas WHERE data = ?';
  await env.DB.batch(dias.map((d) =>
    env.DB.prepare(sql).bind(...(acao === 'ocupar' ? [d, nota] : [d]))
  ));
  await registrar(
    env, await usuarioSessao(request, env), 'datas', `${de}..${ate}`, acao,
    anteriores, acao === 'ocupar' ? dias.map((data) => ({ data, nota })) : []
  );
  return json({ ok: true, dias: dias.length });
}
