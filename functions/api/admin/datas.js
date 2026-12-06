import { json, sessaoValida, origemOk } from '../../_lib/auth.js';

const diaValido = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;

export async function onRequestGet({ request, env }) {
  if (!(await sessaoValida(request, env))) return json({ erro: 'Não autorizado' }, 401);
  const mes = new URL(request.url).searchParams.get('mes') || '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return json({ erro: 'Mês inválido' }, 400);
  const { results } = await env.DB.prepare(
    'SELECT data, nota FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data'
  ).bind(mes + '-01', mes + '-31').all();
  return json({ mes, ocupadas: results });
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
  const sql = acao === 'ocupar'
    ? 'INSERT OR REPLACE INTO datas_ocupadas (data, nota) VALUES (?, ?)'
    : 'DELETE FROM datas_ocupadas WHERE data = ?';
  await env.DB.batch(dias.map((d) =>
    env.DB.prepare(sql).bind(...(acao === 'ocupar' ? [d, nota] : [d]))
  ));
  return json({ ok: true, dias: dias.length });
}
