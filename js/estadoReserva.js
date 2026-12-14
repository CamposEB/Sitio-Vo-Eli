// Estado único da consulta/reserva: a barra do hero, o calendário e os
// cards de experiência leem e escrevem no mesmo objeto.
import { urlWhatsApp } from './mensagem.js';

const estado = {
  entrada: '',
  saida: '',
  pessoas: 15,
  modalidade: 'final-de-semana',
  pets: false,
  obs: '',
  whatsapp: '5522992585524',
  instagram: '@sitiovoelievoniltinha',
  precos: [] // vindos de /api/precos (condições de pagamento atuais)
};

const ouvintes = new Set();

export function obterEstado() { return estado; }

export function definir(parcial) {
  Object.assign(estado, parcial);
  const copia = { ...estado };
  ouvintes.forEach((f) => { try { f(copia); } catch { /* um ouvinte não quebra os outros */ } });
}

export function assinar(fn) {
  ouvintes.add(fn);
  fn({ ...estado });
  return () => ouvintes.delete(fn);
}

export async function carregarConfiguracoes() {
  try {
    const r = await fetch('/api/site', { headers: { accept: 'application/json' } });
    if (!r.ok) return null;
    const c = await r.json();
    const parcial = {};
    if (c.whatsapp) parcial.whatsapp = c.whatsapp;
    if (c.instagram) parcial.instagram = c.instagram;
    if (Object.keys(parcial).length) definir(parcial);
    return c;
  } catch { return null; }
}

export async function carregarPrecos() {
  if (estado.precos.length) return estado.precos;
  try {
    const r = await fetch('/api/precos', { headers: { accept: 'application/json' } });
    if (!r.ok) return [];
    const { precos } = await r.json();
    definir({ precos: Array.isArray(precos) ? precos : [] });
    return estado.precos;
  } catch { return []; }
}

export function formatarBRL(centavos) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(centavos / 100);
}

// Menor preço ativo (sem período, ou com o período cobrindo a entrada).
// Usado como estimativa do pacote final de semana/feriado; as demais
// modalidades ainda não têm preço por modalidade cadastrado → sob consulta.
export function precoBase(entradaISO) {
  const ativos = estado.precos.filter((p) => {
    if (!entradaISO) return true;
    if (p.data_inicio && entradaISO < p.data_inicio) return false;
    if (p.data_fim && entradaISO > p.data_fim) return false;
    return true;
  });
  if (!ativos.length) return null;
  return ativos.reduce((menor, p) => (p.valor < menor.valor ? p : menor), ativos[0]);
}

export function valorEstimado({ modalidade, entrada, descontoPercent, finsDeSemana } = {}) {
  if (!['final-de-semana', 'feriados'].includes(modalidade)) return null;
  const base = precoBase(entrada);
  if (!base) return null;
  // O preço cadastrado é o do pacote de um fim de semana (sex a dom):
  // períodos maiores somam um pacote por sexta-feira dentro do intervalo.
  const mult = Math.max(1, Math.floor(Number(finsDeSemana) || 1));
  let centavos = base.valor * mult;
  let rotulo = base.titulo;
  if (mult > 1) rotulo += ` (${mult} fins de semana)`;
  if (descontoPercent) {
    centavos = Math.round(centavos * (1 - descontoPercent / 100));
    rotulo += ` (promoção −${descontoPercent}%)`;
  }
  return { centavos, texto: `${formatarBRL(centavos)} — ${rotulo}`, rotulo };
}

export function linkWhatsApp(texto) {
  return urlWhatsApp(estado.whatsapp, texto);
}
