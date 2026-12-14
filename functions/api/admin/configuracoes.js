import { json, origemOk } from '../../_lib/auth.js';
import { acesso, registrar, semAcesso } from '../../_lib/admin.js';

// Edição de configurações públicas do site (tabela `settings`, migration 0001):
// whatsapp, instagram, aviso (texto/ativo/validade), hero_frase,
// historia_resumo. Chaves fora da lista são recusadas.

const PERMITIDAS = ['whatsapp', 'instagram', 'aviso_texto', 'aviso_ativo', 'aviso_validade', 'hero_frase', 'historia_resumo', 'regras'];
const SQL_TABELA = 'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)';

async function lerTodas(env) {
  await env.DB.prepare(SQL_TABELA).run();
  const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
  const mapa = {};
  for (const r of results) mapa[r.key] = r.value;
  return mapa;
}

export async function onRequestGet({ request, env }) {
  if (!(await acesso(request, env))) return semAcesso();
  return json({ configuracoes: await lerTodas(env) });
}

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  let body = {};
  try { body = await request.json(); } catch {}
  const chave = String(body.chave || '').trim();
  if (!PERMITIDAS.includes(chave)) return json({ erro: 'Configuração não permitida.' }, 400);
  let valor = String(body.valor ?? '').slice(0, 2000);
  if (chave === 'whatsapp') {
    valor = valor.replace(/\D/g, '');
    if (valor && (valor.length < 10 || valor.length > 15)) return json({ erro: 'WhatsApp inválido. Use DDD + número (com 55 na frente, ex.: 5522999999999).' }, 400);
  }
  if (chave === 'aviso_ativo') valor = valor === '1' ? '1' : '0';
  if (chave === 'aviso_validade' && valor && !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return json({ erro: 'Validade do aviso inválida.' }, 400);
  }
  const antes = (await lerTodas(env))[chave] ?? null;
  await env.DB.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind(chave, valor).run();
  await registrar(env, usuario, 'configuracao', chave, 'editar', antes, valor);
  return json({ ok: true, chave, valor });
}
