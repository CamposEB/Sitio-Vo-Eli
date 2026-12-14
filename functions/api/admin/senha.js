import { json, hashSenha, verificarSenha, sessaoValida, usuarioSessao, origemOk } from '../../_lib/auth.js';

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  if (!(await sessaoValida(request, env))) return json({ erro: 'Não autorizado' }, 401);

  let body = {};
  try { body = await request.json(); } catch {}
  const atual = String(body.atual || '').slice(0, 200);
  const nova = String(body.nova || '').slice(0, 200);
  if (nova.length < 6) return json({ erro: 'A nova senha deve ter pelo menos 6 caracteres.' }, 400);

  const usuario = await usuarioSessao(request, env);
  const conta = await env.DB.prepare(
    'SELECT senha_hash FROM usuarios WHERE usuario = ?'
  ).bind(usuario).first();
  if (!conta || !(await verificarSenha(atual, conta.senha_hash))) {
    return json({ erro: 'Senha atual incorreta.' }, 401);
  }
  await env.DB.prepare('UPDATE usuarios SET senha_hash = ? WHERE usuario = ?')
    .bind(await hashSenha(nova), usuario).run();
  await env.DB.prepare(
    'INSERT INTO historico (usuario, entidade, entidade_id, acao, antes, depois, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(usuario, 'usuario', usuario, 'senha_alterada', null, null, new Date().toISOString()).run();
  return json({ ok: true });
}
