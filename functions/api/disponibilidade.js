import { json } from '../_lib/auth.js';

// API pública de disponibilidade.
// Novo formato: GET /api/disponibilidade?from=YYYY-MM-DD&to=YYYY-MM-DD
//   -> { from, to, days: [{ date, status, modality, promo, special }] }
//      status: 'livre' | 'reservado' | 'bloqueado'
//      promo: { label, discountPercent } | null
//      special: { label } | null
//   Nunca expoe nome de cliente, telefone, valor negociado ou nota interna.
// Compatibilidade: GET ?mes=YYYY-MM -> { mes, ocupadas: [...] } (formato antigo),
// mais o campo `days` do novo formato para o range daquele mês.
// Cache público curto (45s). Fontes: datas_ocupadas (bloqueios manuais),
// reservas confirmadas/pre-reservas ativas (reservado) e, se a tabela
// `periods` existir, promoções/datas especiais/reservas/bloqueios novos.

const diaValido = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const isoUTC = (d) => d.toISOString().slice(0, 10);
const somarDias = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return isoUTC(d); };

function expandir(mapa, inicio, fim, aplicar) {
  let d = inicio;
  for (let i = 0; d <= fim && i < 400; i++) {
    const atual = mapa.get(d) || { date: d, status: 'livre', modality: null, promo: null, special: null };
    aplicar(atual);
    mapa.set(d, atual);
    d = somarDias(d, 1);
  }
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const mes = url.searchParams.get('mes') || '';
  let from = url.searchParams.get('from') || '';
  let to = url.searchParams.get('to') || '';

  if (!from && !to && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    from = mes + '-01';
    to = mes + '-31';
  }
  if (!diaValido(from) || !diaValido(to) || to < from) {
    return json({ erro: 'Período inválido. Use ?from=AAAA-MM-DD&to=AAAA-MM-DD ou ?mes=AAAA-MM.' }, 400);
  }
  if ((new Date(to + 'T00:00:00Z') - new Date(from + 'T00:00:00Z')) / 864e5 > 366) {
    return json({ erro: 'Período máximo: 366 dias.' }, 400);
  }

  const mapa = new Map();
  // Banco ainda não provisionado (ex.: `wrangler pages dev` sem aplicar o
  // schema no D1 local): em vez de HTTP 500, devolve tudo "livre" com
  // apiOk=false — o site entra no modo "consulte pelo WhatsApp" sem quebrar.
  let apiOk = true;
  try {
    const manuais = await env.DB.prepare(
      'SELECT data FROM datas_ocupadas WHERE data >= ? AND data <= ? ORDER BY data'
    ).bind(from, to).all();
    for (const r of manuais.results) {
      mapa.set(r.data, { date: r.data, status: 'bloqueado', modality: null, promo: null, special: null });
    }

    const reservas = await env.DB.prepare(
      `SELECT inicio, fim FROM reservas
       WHERE inicio <= ? AND fim >= ?
         AND (status = 'confirmada' OR (status = 'pre-reserva' AND expira_em > ?))`
    ).bind(to, from, Date.now()).all();
    for (const reserva of reservas.results) {
      const ini = reserva.inicio < from ? from : reserva.inicio;
      const fim = reserva.fim > to ? to : reserva.fim;
      expandir(mapa, ini, fim, (dia) => { dia.status = 'reservado'; });
    }
  } catch {
    apiOk = false;
  }

  // Tabela nova (periods): promoções, datas especiais, reservas e bloqueios.
  // Se ainda não existir no banco (migration não aplicada), ignora sem erro.
  try {
    const periodos = await env.DB.prepare(
      `SELECT kind, status, start_date, end_date, modality, label, discount_percent
       FROM periods
       WHERE start_date <= ? AND end_date >= ? AND status != 'cancelled'`
    ).bind(to, from).all();
    for (const p of periodos.results) {
      const ini = p.start_date < from ? from : p.start_date;
      const fim = p.end_date > to ? to : p.end_date;
      expandir(mapa, ini, fim, (dia) => {
        if (p.kind === 'reserved') dia.status = 'reservado';
        else if (p.kind === 'blocked') dia.status = 'bloqueado';
        else if (p.kind === 'promo') dia.promo = { label: p.label || 'Promoção', discountPercent: p.discount_percent ?? null };
        else if (p.kind === 'special') dia.special = { label: p.label || 'Data especial' };
        if (p.modality) dia.modality = p.modality;
      });
    }
  } catch { /* migration 0001 ainda não aplicada neste ambiente */ }

  const days = [];
  for (let d = from, i = 0; d <= to && i < 400; d = somarDias(d, 1), i++) {
    days.push(mapa.get(d) || { date: d, status: 'livre', modality: null, promo: null, special: null });
  }

  const ocupadas = days.filter((d) => d.status !== 'livre').map((d) => d.date);
  return json(
    { from, to, mes: mes || from.slice(0, 7), ocupadas, days, apiOk },
    200,
    { 'cache-control': apiOk ? 'public, max-age=45' : 'no-store' }
  );
}
