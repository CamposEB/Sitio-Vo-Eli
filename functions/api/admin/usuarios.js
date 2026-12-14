import { json, origemOk, hashSenha } from '../../_lib/auth.js';
import { acesso, registrar, semAcesso } from '../../_lib/admin.js';

export async function onRequestGet({ request, env }) {
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  if (usuario !== 'yago') return json({ erro: 'Somente Yago pode gerenciar os acessos.' }, 403);
  const { results } = await env.DB.prepare(
    'SELECT usuario, papel, criado_em FROM usuarios ORDER BY usuario'
  ).all();
  return json({ usuarios: results });
}

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  if (usuario !== 'yago') return json({ erro: 'Somente Yago pode gerenciar os acessos.' }, 403);
  let body = {};
  try { body = await request.json(); } catch {}
  const nome = String(body.usuario || '').trim().toLowerCase();
  const senha = String(body.senha || '');
  if (!/^[a-z0-9._-]{3,30}$/.test(nome) || nome === 'yago' || senha.length < 8 || senha.length > 200) {
    return json({ erro: 'Informe um usuário válido e uma senha de pelo menos 8 caracteres.' }, 400);
  }
  const existe = await env.DB.prepare('SELECT usuario FROM usuarios WHERE usuario = ?').bind(nome).first();
  if (existe) return json({ erro: 'Esse usuário já existe.' }, 409);
  const conta = { usuario: nome, papel: 'admin', criado_em: new Date().toISOString() };
  await env.DB.prepare(
    'INSERT INTO usuarios (usuario,senha_hash,papel,criado_em) VALUES (?,?,?,?)'
  ).bind(nome, await hashSenha(senha), conta.papel, conta.criado_em).run();
  await registrar(env, usuario, 'usuario', nome, 'criado', null, conta);
  return json({ ok: true, usuario: conta }, 201);
}

export async function onRequestDelete({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  if (usuario !== 'yago') return json({ erro: 'Somente Yago pode gerenciar os acessos.' }, 403);
  const nome = new URL(request.url).searchParams.get('usuario') || '';
  if (!nome || nome === 'yago') return json({ erro: 'Não é possível remover este usuário.' }, 400);
  const conta = await env.DB.prepare(
    'SELECT usuario, papel, criado_em FROM usuarios WHERE usuario = ?'
  ).bind(nome).first();
  if (!conta) return json({ erro: 'Usuário não encontrado.' }, 404);
  await env.DB.prepare('DELETE FROM usuarios WHERE usuario = ?').bind(nome).run();
  await registrar(env, usuario, 'usuario', nome, 'removido', conta, null);
  return json({ ok: true });
}
