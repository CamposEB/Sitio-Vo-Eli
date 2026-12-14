// Hero (slideshow + vídeo opcional), barra de consulta, menu, aviso,
// flutuante "Datas" e links genéricos de WhatsApp.
import { obterEstado, definir, assinar, carregarConfiguracoes, linkWhatsApp } from './estadoReserva.js';
import { urlWhatsApp } from './mensagem.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const economizarDados = Boolean(navigator.connection && navigator.connection.saveData);

/* ---------- Slideshow + vídeo ---------- */
const slides = $$('.hero-slide');
if (slides.length > 1 && !reduzMovimento && !economizarDados) {
  let atual = 0;
  setInterval(() => {
    atual = (atual + 1) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('ativo', i === atual));
  }, 6000);
}
// Vídeo curto de fundo: só carrega se existir assets/hero.mp4 e a conexão permitir.
if (!reduzMovimento && !economizarDados) {
  fetch('assets/hero.mp4', { method: 'HEAD' }).then((r) => {
    if (!r.ok) return;
    const video = document.createElement('video');
    video.className = 'hero-video';
    video.muted = true; video.loop = true; video.playsInline = true; video.autoplay = true;
    video.setAttribute('aria-hidden', 'true');
    video.src = 'assets/hero.mp4';
    video.addEventListener('canplay', () => video.classList.add('on'), { once: true });
    $('.hero')?.prepend(video);
  }).catch(() => {});
}

/* ---------- Configurações públicas (WhatsApp, aviso, frase do hero) ---------- */
carregarConfiguracoes().then((c) => {
  if (!c) return;
  if (c.aviso && c.aviso.texto) {
    const barra = $('#aviso-barra');
    if (barra) { $('#aviso-texto').textContent = c.aviso.texto; barra.hidden = false; }
  }
  if (c.heroFrase) {
    const frase = $('#hero-frase');
    if (frase) frase.textContent = c.heroFrase;
  }
});

// Links genéricos de WhatsApp (flutuante) usam a mensagem padrão.
function aplicarLinksGenericos() {
  const msg = 'Olá! Vi o site do Sítio Vô Eli e Vovó Niltinha e gostaria de saber os valores e a disponibilidade.';
  $$('.js-wa-generico').forEach((a) => { a.href = urlWhatsApp(obterEstado().whatsapp, msg); });
}
assinar(aplicarLinksGenericos);

/* ---------- Barra de consulta ---------- */
const bar = $('#consulta-bar');
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
if (bar) {
  const entrada = $('#cb-entrada'), saida = $('#cb-saida'), pessoas = $('#cb-pessoas'), modalidade = $('#cb-modalidade'), pets = $('#cb-pets');
  if (entrada) entrada.min = hojeISO();
  // Modalidades (select) a partir do mesmo JSON usado nos cards.
  fetch('data/modalidades.json').then((r) => r.json()).then((d) => {
    if (!modalidade || !Array.isArray(d.modalidades)) return;
    modalidade.innerHTML = '';
    d.modalidades.forEach((m) => {
      const o = document.createElement('option');
      o.value = m.id; o.textContent = m.nomeCurto || m.nome;
      modalidade.appendChild(o);
    });
    modalidade.value = obterEstado().modalidade;
  }).catch(() => {});
  // O estado compartilhado atualiza os campos (cards de experiência etc.).
  assinar((e) => {
    if (document.activeElement !== entrada && entrada.value !== e.entrada) entrada.value = e.entrada;
    if (document.activeElement !== saida && saida.value !== e.saida) saida.value = e.saida;
    if (document.activeElement !== pessoas) pessoas.value = e.pessoas;
    if (modalidade.value !== e.modalidade) modalidade.value = e.modalidade;
    pets.value = e.pets ? 'sim' : 'nao';
  });
  bar.addEventListener('submit', (ev) => {
    ev.preventDefault();
    definir({
      entrada: entrada.value, saida: saida.value,
      pessoas: Math.max(1, Math.min(30, Number(pessoas.value) || 15)),
      modalidade: modalidade.value, pets: pets.value === 'sim'
    });
    document.getElementById('datas')?.scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth' });
  });
}

/* ---------- Menu (tela cheia no mobile) + seção ativa ---------- */
const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
const fecharMenu = () => {
  if (!menu) return;
  menu.classList.remove('open');
  burger?.setAttribute('aria-expanded', 'false');
  burger?.setAttribute('aria-label', 'Abrir menu');
  document.body.classList.remove('lock');
};
burger?.addEventListener('click', () => {
  const abrir = !menu.classList.contains('open');
  menu.classList.toggle('open', abrir);
  burger.setAttribute('aria-expanded', String(abrir));
  burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  document.body.classList.toggle('lock', abrir);
});
menu?.addEventListener('click', (e) => { if (e.target.closest('a')) fecharMenu(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });

const links = $$('#menu a');
const secoes = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && secoes.length) {
  const spy = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => {
        const ativo = a.getAttribute('href') === '#' + en.target.id;
        a.classList.toggle('active', ativo);
        if (ativo) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach((s) => spy.observe(s));
}

/* ---------- Ano do rodapé ---------- */
const ano = $('#ano');
if (ano) ano.textContent = new Date().getFullYear();

export { linkWhatsApp };
