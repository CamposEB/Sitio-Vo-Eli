import { json, origemOk } from '../../_lib/auth.js';
import { acesso, registrar, validarDia, semAcesso } from '../../_lib/admin.js';

const ler = (r) => ({
  id: r.id, titulo: r.titulo, valor: r.valor, descricao: r.descricao,
  data_inicio: r.data_inicio, data_fim: r.data_fim, ordem: r.ordem, ativo: r.ativo
});

export async function onRequestGet({ request, env }) {
  if (!(await acesso(request, env))) return semAcesso();
  const { results } = await env.DB.prepare('SELECT * FROM precos ORDER BY ordem, titulo').all();
  return json({ precos: results });
}

export async function onRequestPut({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  let body = {};
  try { body = await request.json(); } catch {}
  if (!Array.isArray(body.precos) || body.precos.length > 30) return json({ erro: 'Lista de preços inválida.' }, 400);
  const novos = [];
  for (const [i, p] of body.precos.entries()) {
    const item = {
      id: String(p.id || crypto.randomUUID()).slice(0, 80),
      titulo: String(p.titulo || '').trim().slice(0, 80),
      valor: Number(p.valor),
      descricao: String(p.descricao || '').trim().slice(0, 300),
      data_inicio: p.data_inicio || null,
      data_fim: p.data_fim || null,
      ordem: i + 1,
      ativo: p.ativo === false ? 0 : 1
    };
    if (!item.titulo || !Number.isInteger(item.valor) || item.valor < 0 ||
      (item.data_inicio && !validarDia(item.data_inicio)) ||
      (item.data_fim && !validarDia(item.data_fim)) ||
      (item.data_inicio && item.data_fim && item.data_fim < item.data_inicio)) {
      return json({ erro: 'Preencha títulos, valores e períodos válidos.' }, 400);
    }
    novos.push(item);
  }
  const anteriores = (await env.DB.prepare('SELECT * FROM precos ORDER BY ordem, titulo').all()).results.map(ler);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM precos'),
    ...novos.map((p) => env.DB.prepare(
      'INSERT INTO precos (id,titulo,valor,descricao,data_inicio,data_fim,ordem,ativo) VALUES (?,?,?,?,?,?,?,?)'
    ).bind(p.id, p.titulo, p.valor, p.descricao, p.data_inicio, p.data_fim, p.ordem, p.ativo))
  ]);
  await registrar(env, usuario, 'precos', 'todos', 'atualizados', anteriores, novos);
  return json({ ok: true, precos: novos });
}
