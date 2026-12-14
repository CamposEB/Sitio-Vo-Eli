import { json, iguais, hashSenha, verificarSenha, criarSessaoUsuario, cookie, origemOk, usuarioSessao } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ erro: 'Senha do painel não configurada.' }, 500);
  }
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const agora = Date.now();
  const t = await env.DB.prepare('SELECT n, ate FROM tentativas WHERE chave = ?').bind(ip).first();
  const ativa = t && t.ate > agora;
  if (ativa && t.n >= 8) return json({ erro: 'Muitas tentativas. Aguarde 15 minutos.' }, 429);

  let body = {};
  try { body = await request.json(); } catch {}
  const usuario = String(body.usuario || '').trim().toLowerCase();
  const senhaInformada = String(body.senha || '').slice(0, 200);
  let conta = await env.DB.prepare('SELECT usuario, senha_hash FROM usuarios WHERE usuario = ?').bind(usuario).first();
  if (!conta && usuario === 'yago') {
    const configurada = await env.DB.prepare(
      'SELECT valor FROM configuracoes WHERE chave = ?'
    ).bind('senha_hash').first();
    const senhaBootstrapValida = configurada
      ? await verificarSenha(senhaInformada, configurada.valor)
      : await iguais(senhaInformada, env.ADMIN_PASSWORD);
    if (senhaBootstrapValida) {
      const novaHash = await hashSenha(senhaInformada);
      await env.DB.prepare(
        'INSERT OR IGNORE INTO usuarios (usuario, senha_hash, papel, criado_em) VALUES (?, ?, ?, ?)'
      ).bind('yago', novaHash, 'admin', new Date().toISOString()).run();
      conta = await env.DB.prepare('SELECT usuario, senha_hash FROM usuarios WHERE usuario = ?').bind(usuario).first();
    }
  }
  if (!conta || !(await verificarSenha(senhaInformada, conta.senha_hash))) {
    await env.DB.prepare(
      'INSERT OR REPLACE INTO tentativas (chave, n, ate) VALUES (?, ?, ?)'
    ).bind(ip, ativa ? t.n + 1 : 1, ativa ? t.ate : agora + 15 * 60000).run();
    return json({ erro: 'Senha incorreta.' }, 401);
  }
  await env.DB.prepare('DELETE FROM tentativas WHERE chave = ?').bind(ip).run();
  return json({ ok: true }, 200, { 'set-cookie': cookie(await criarSessaoUsuario(env, usuario), 604800) });
}

export async function onRequestGet({ request, env }) {
  const usuario = await usuarioSessao(request, env);
  return usuario ? json({ usuario }) : json({ erro: 'Não autorizado' }, 401);
}

export async function onRequestDelete({ request }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
}
