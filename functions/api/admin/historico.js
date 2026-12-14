import { json, origemOk } from '../../_lib/auth.js';
import { acesso, registrar, semAcesso } from '../../_lib/admin.js';

export async function onRequestGet({ request, env }) {
  if (!(await acesso(request, env))) return semAcesso();
  const { results } = await env.DB.prepare(
    'SELECT id, usuario, entidade, entidade_id, acao, antes, depois, criado_em, desfeito_em FROM historico ORDER BY id DESC LIMIT 100'
  ).all();
  return json({ historico: results.map((r) => ({
    ...r,
    antes: r.antes ? JSON.parse(r.antes) : null,
    depois: r.depois ? JSON.parse(r.depois) : null
  })) });
}

export async function onRequestDelete({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  if (!(await acesso(request, env))) return semAcesso();
  const r = await env.DB.prepare('DELETE FROM historico').run();
  return json({ ok: true, apagados: r.meta?.changes ?? 0 });
}

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  let body = {};
  try { body = await request.json(); } catch {}
  const id = Number(body.id);
  if (!Number.isSafeInteger(id) || id < 1) return json({ erro: 'Ação inválida.' }, 400);
  const registro = await env.DB.prepare('SELECT * FROM historico WHERE id = ?').bind(id).first();
  if (!registro || registro.desfeito_em) return json({ erro: 'Esta alteração já foi desfeita ou não existe.' }, 409);

  const antes = registro.antes ? JSON.parse(registro.antes) : null;
  const depois = registro.depois ? JSON.parse(registro.depois) : null;
  if (registro.entidade === 'reserva') {
    if (registro.acao === 'criada') {
      await env.DB.prepare('DELETE FROM reservas WHERE id = ?').bind(registro.entidade_id).run();
    } else if (antes) {
      await env.DB.prepare(
        `UPDATE reservas SET nome=?,whatsapp=?,pessoas=?,ocasiao=?,inicio=?,fim=?,valor_total=?,forma_pagamento=?,status=?,
         valor_entrada=?,valor_pago=?,vencimento_saldo=?,expira_em=?,atualizado_em=? WHERE id=?`
      ).bind(
        antes.nome, antes.whatsapp, antes.pessoas, antes.ocasiao, antes.inicio, antes.fim, antes.valor_total,
        antes.forma_pagamento, antes.status, antes.valor_entrada, antes.valor_pago, antes.vencimento_saldo,
        antes.expira_em, new Date().toISOString(), registro.entidade_id
      ).run();
    } else return json({ erro: 'Não há dados para desfazer esta reserva.' }, 400);
  } else if (registro.entidade === 'precos') {
    if (!Array.isArray(antes)) return json({ erro: 'Não há dados para desfazer os preços.' }, 400);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM precos'),
      ...antes.map((p) => env.DB.prepare(
        'INSERT INTO precos (id,titulo,valor,descricao,data_inicio,data_fim,ordem,ativo) VALUES (?,?,?,?,?,?,?,?)'
      ).bind(p.id, p.titulo, p.valor, p.descricao, p.data_inicio, p.data_fim, p.ordem, p.ativo))
    ]);
  } else if (registro.entidade === 'datas') {
    const [de, ate] = registro.entidade_id.split('..');
    if (!de || !ate) return json({ erro: 'Período do histórico inválido.' }, 400);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM datas_ocupadas WHERE data >= ? AND data <= ?').bind(de, ate),
      ...(Array.isArray(antes) ? antes.map((d) => env.DB.prepare(
        'INSERT OR REPLACE INTO datas_ocupadas (data, nota) VALUES (?, ?)'
      ).bind(d.data, d.nota || '')) : [])
    ]);
  } else if (registro.entidade === 'usuario' && registro.acao === 'criado' && depois) {
    await env.DB.prepare('DELETE FROM usuarios WHERE usuario = ?').bind(registro.entidade_id).run();
  } else if (registro.entidade === 'foto' && env.MEDIA && depois) {
    const chave = `assets/${registro.entidade_id}`;
    if (antes?.existia && antes.backupKey) {
      const backup = await env.MEDIA.get(antes.backupKey);
      if (!backup) return json({ erro: 'A cópia anterior da foto não foi encontrada.' }, 410);
      await env.MEDIA.put(chave, await backup.arrayBuffer(), {
        httpMetadata: { contentType: backup.httpMetadata?.contentType || 'application/octet-stream' }
      });
    } else {
      await env.MEDIA.delete(chave);
    }
  } else {
    return json({ erro: 'Esta alteração não pode ser desfeita por segurança.' }, 400);
  }
  await env.DB.prepare('UPDATE historico SET desfeito_em = ? WHERE id = ?')
    .bind(new Date().toISOString(), id).run();
  await registrar(env, usuario, registro.entidade, registro.entidade_id, 'desfeito', depois, antes);
  return json({ ok: true });
}
