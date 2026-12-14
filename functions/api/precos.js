import { json } from '../_lib/auth.js';

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    'SELECT id, titulo, valor, descricao, data_inicio, data_fim, ordem FROM precos WHERE ativo = 1 ORDER BY ordem, titulo'
  ).all();
  return json({ precos: results }, 200, { 'cache-control': 'public, max-age=60' });
}
