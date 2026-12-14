import { json, origemOk } from '../../_lib/auth.js';
import { acesso, registrar, semAcesso } from '../../_lib/admin.js';

const nomes = [
  'logo.webp', 'hero.webp', 'area-gourmet.webp', 'piscina.webp', 'quarto-casal.webp',
  'lago-palapas.webp', 'casa-frente.webp', 'churrasqueira.webp', 'campo-casa.webp',
  'quarto-duplo.webp', 'quarto-suite.webp', 'sala.webp', 'cozinha.webp', 'sinuca.webp',
  'area-coberta.webp', 'placa.webp', 'paisagem.webp'
];

export async function onRequestGet({ request, env }) {
  if (!(await acesso(request, env))) return semAcesso();
  const fotos = await Promise.all(nomes.map(async (nome) => {
    const obj = await env.MEDIA.head(`assets/${nome}`);
    return { nome, atualizado_em: obj?.uploaded?.toISOString() || null, tamanho: obj?.size || 0 };
  }));
  return json({ fotos });
}

export async function onRequestPost({ request, env }) {
  if (!origemOk(request)) return json({ erro: 'Origem inválida.' }, 403);
  const usuario = await acesso(request, env);
  if (!usuario) return semAcesso();
  const form = await request.formData();
  const nome = String(form.get('nome') || '');
  const arquivo = form.get('arquivo');
  if (!nomes.includes(nome) || !(arquivo instanceof File)) return json({ erro: 'Selecione uma foto válida.' }, 400);
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type) || arquivo.size < 1 || arquivo.size > 10 * 1024 * 1024) {
    return json({ erro: 'Use uma imagem JPG, PNG ou WebP de até 10 MB.' }, 400);
  }
  const chave = `assets/${nome}`;
  const anterior = await env.MEDIA.get(chave);
  let backupKey = null;
  if (anterior) {
    backupKey = `historico/${crypto.randomUUID()}/${nome}`;
    await env.MEDIA.put(backupKey, await anterior.arrayBuffer(), {
      httpMetadata: { contentType: anterior.httpMetadata?.contentType || 'application/octet-stream' }
    });
  }
  await env.MEDIA.put(chave, arquivo.stream(), {
    httpMetadata: { contentType: arquivo.type, cacheControl: 'public, max-age=300' }
  });
  await registrar(env, usuario, 'foto', nome, 'substituida', { existia: Boolean(anterior), backupKey }, { nome });
  return json({ ok: true, nome });
}
