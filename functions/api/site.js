import { json } from '../_lib/auth.js';

// Configurações públicas do site (somente leitura):
// { whatsapp, instagram, aviso: { texto, ativo, validade } | null, heroFrase, historiaResumo }
// Lê da tabela `settings` (migration 0001). Se a tabela não existir ou a
// chave não estiver cadastrada, usa os padrões atuais do site — assim a
// página nunca quebra por falta da migration.
const PADRAO = {
  whatsapp: '5522992585524',
  instagram: '@sitiovoelievoniltinha',
  hero_frase: 'O sítio inteiro só para o seu grupo, com piscinas, lago natural e churrasqueira, em Areia Branca, Macaé – RJ.',
  historia_resumo: ''
};

async function lerSettings(env) {
  const mapa = {};
  try {
    const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
    for (const r of results) mapa[r.key] = r.value;
  } catch { /* migration 0001 ainda não aplicada */ }
  return mapa;
}

export async function onRequestGet({ env }) {
  const s = await lerSettings(env);
  const hoje = new Date().toISOString().slice(0, 10);
  const avisoTexto = (s.aviso_texto || '').trim();
  const avisoAtivo = s.aviso_ativo === '1' && avisoTexto.length > 0;
  const validade = s.aviso_validade || '';
  const aviso = avisoAtivo && (!validade || validade >= hoje)
    ? { texto: avisoTexto, ativo: true, validade: validade || null }
    : null;
  const whatsapp = (s.whatsapp || PADRAO.whatsapp).replace(/\D/g, '') || PADRAO.whatsapp;
  return json({
    whatsapp,
    instagram: s.instagram || PADRAO.instagram,
    aviso,
    heroFrase: s.hero_frase || PADRAO.hero_frase,
    historiaResumo: s.historia_resumo || PADRAO.historia_resumo
  }, 200, { 'cache-control': 'public, max-age=45' });
}
