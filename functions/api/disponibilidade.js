import { json } from '../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const mes = new URL(request.url).searchParams.get('mes') || '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    return json({ erro: 'Mês inválido' }, 400);
  }
  const { results } = await env.DB.prepare(
    'SELECT data FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data'
  ).bind(mes + '-01', mes + '-31').all();
  const reservas = await env.DB.prepare(
    `SELECT inicio, fim FROM reservas
     WHERE inicio <= ? AND fim >= ?
       AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?))`
  ).bind(mes + '-31', mes + '-01', Date.now()).all();
  const ocupadas = new Set(results.map((r) => r.data));
  for (const reserva of reservas.results) {
    const inicio = reserva.inicio < mes + '-01' ? mes + '-01' : reserva.inicio;
    const fim = reserva.fim > mes + '-31' ? mes + '-31' : reserva.fim;
    for (let d = new Date(inicio + 'T00:00:00Z'); d.toISOString().slice(0, 10) <= fim; d.setUTCDate(d.getUTCDate() + 1)) {
      ocupadas.add(d.toISOString().slice(0, 10));
    }
  }
  return json({ mes, ocupadas: [...ocupadas].sort() }, 200, { 'cache-control': 'public, max-age=15' });
}
