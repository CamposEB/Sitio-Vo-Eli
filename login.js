import { json, iguais, criarSessao, cookie, origemOk } from '../../_lib/auth.js';
export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json({ erro: 'Senha do painel não configurada.' }, 500);
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const agora = Date.now();
  const t = await env.DB.prepare('SELECT n, ate FROM tentativas WHERE chave = ?').bind(ip).first();
  const ativa = t && t.ate > agora;
  if (ativa && t.n >= 8) return json({ erro: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);
  let body = {};
  try { body = await request.json(); } catch {}
  const okU = await iguais(String(body.usuario || '').trim().toLowerCase().slice(0, 80), (env.ADMIN_USER || 'admin').toLowerCase());
  const okS = await iguais(String(body.senha || '').slice(0, 200), env.ADMIN_PASSWORD);
  if (!(okU && okS)) {
    await env.DB.prepare('INSERT OR REPLACE INTO tentativas (chave, n, ate) VALUES (?, ?, ?)')
      .bind(ip, ativa ? t.n + 1 : 1, ativa ? t.ate : agora + 15 * 60000).run();
    return json({ erro: 'Usuário ou senha incorretos.' }, 401);
  }
  await env.DB.prepare('DELETE FROM tentativas WHERE chave = ?').bind(ip).run();
  return json({ ok: true }, 200, { 'set-cookie': cookie(await criarSessao(env), 604800) });
}
export async function onRequestDelete({ request }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
}