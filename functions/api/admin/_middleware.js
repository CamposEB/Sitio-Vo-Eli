import { json, sessaoValida } from '../../_lib/auth.js';

// Defesa em profundidade: todas as rotas /api/admin/* exigem sessão válida,
// exceto o login (que cria a sessão). Os handlers individuais continuam
// validando por conta própria (comportamento atual preservado).
export async function onRequest({ request, env, next }) {
  const caminho = new URL(request.url).pathname;
  if (caminho.endsWith('/api/admin/login')) return next();
  if (!(await sessaoValida(request, env))) {
    return json({ erro: 'Não autorizado' }, 401);
  }
  return next();
}
