import { json, usuarioSessao } from './auth.js';

export async function acesso(request, env) {
  const usuario = await usuarioSessao(request, env);
  return usuario || '';
}

export const validarDia = (dia) => {
  if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return false;
  const valor = new Date(dia + 'T00:00:00Z');
  return Number.isFinite(valor.getTime()) && valor.toISOString().slice(0, 10) === dia;
};

export async function registrar(env, usuario, entidade, entidadeId, acao, antes, depois) {
  await env.DB.prepare(
    'INSERT INTO historico (usuario, entidade, entidade_id, acao, antes, depois, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(
    usuario, entidade, String(entidadeId), acao,
    antes == null ? null : JSON.stringify(antes),
    depois == null ? null : JSON.stringify(depois),
    new Date().toISOString()
  ).run();
}

export const semAcesso = () => json({ erro: 'Não autorizado' }, 401);
