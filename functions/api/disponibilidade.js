import { json } from '../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const mes = new URL(request.url).searchParams.get('mes') || '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    return json({ erro: 'Mês inválido' }, 400);
  }
  const { results } = await env.DB.prepare(
    'SELECT data FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data'
  ).bind(mes + '-01', mes + '-31').all();
  return json({ mes, ocupadas: results.map((r) => r.data) }, 200, { 'cache-control': 'public, max-age=15' });
}
