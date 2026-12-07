// ============================================================
// CONFIGURAÇÃO: troque pelo WhatsApp do sítio (55 + DDD + número, só dígitos)
// Exemplo: 5522999998888
// ============================================================
const WHATSAPP = '5522992585524';

document.documentElement.classList.add('js');

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- WhatsApp ---------- */
const waUrl = (msg) => 'https://wa.me/' + WHATSAPP + (msg ? '?text=' + encodeURIComponent(msg) : '');
const waFormatado = () => {
  const n = WHATSAPP.replace(/^55/, '');
  return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : '+' + WHATSAPP;
};

$$('.js-wa').forEach((a) => {
  a.href = waUrl(a.dataset.msg);
  a.target = '_blank';
  a.rel = 'noopener';
});
$$('.js-wa-num').forEach((el) => { el.textContent = waFormatado(); });

/* ---------- Menu: sombra ao rolar, menu mobile e seção ativa ---------- */
const nav = $('#nav');
const menu = $('#menu');
const burger = $('#burger');

const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

const fecharMenu = () => {
  menu.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Abrir menu');
};
burger.addEventListener('click', () => {
  const abrir = !menu.classList.contains('open');
  menu.classList.toggle('open', abrir);
  burger.setAttribute('aria-expanded', String(abrir));
  burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
});
menu.addEventListener('click', (e) => { if (e.target.closest('a')) fecharMenu(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });
addEventListener('click', (e) => { if (!nav.contains(e.target)) fecharMenu(); });

const links = $$('#menu a');
const secoes = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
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

/* ---------- Revelar ao rolar (apenas títulos e blocos principais) ---------- */
if ('IntersectionObserver' in window && !reduzMovimento) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$('.sec .txt, .sec > h2, .wrap, .contact-info, .quote').forEach((el) => {
    el.classList.add('reveal');
    io.observe(el);
  });
}

/* ---------- Botão flutuante some na seção de contato ---------- */
const flutuante = $('#float');
const contato = $('#contato');
if ('IntersectionObserver' in window && flutuante && contato) {
  new IntersectionObserver(([en]) => flutuante.classList.toggle('hide', en.isIntersecting), { threshold: 0.25 }).observe(contato);
}

/* ---------- Lightbox da galeria ---------- */
const lb = $('#lb');
const lbImg = $('img', lb);
const lbCap = $('#lbcap');
const fotos = $$('#grid img');
let atual = 0;
let abertoPor = null;

const pre = (i) => { const f = fotos[(i + fotos.length) % fotos.length]; new Image().src = f.currentSrc || f.src; };

const mostrar = (i) => {
  atual = (i + fotos.length) % fotos.length;
  const f = fotos[atual];
  lbImg.src = f.currentSrc || f.src;
  lbImg.alt = f.alt;
  lbCap.textContent = f.alt;
  pre(atual + 1);
  pre(atual - 1);
};

fotos.forEach((f, i) => {
  f.tabIndex = 0;
  f.setAttribute('role', 'button');
  f.setAttribute('aria-label', 'Ampliar foto: ' + f.alt);
  const abrir = () => { abertoPor = f; mostrar(i); lb.showModal(); document.body.classList.add('lock'); };
  f.addEventListener('click', abrir);
  f.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); }
  });
});

lb.addEventListener('click', (e) => {
  const acao = e.target.dataset && e.target.dataset.act;
  if (acao === 'prev') return mostrar(atual - 1);
  if (acao === 'next') return mostrar(atual + 1);
  if (acao === 'close' || e.target === lb) lb.close();
});
lb.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrar(atual - 1);
  if (e.key === 'ArrowRight') mostrar(atual + 1);
});
lb.addEventListener('close', () => {
  document.body.classList.remove('lock');
  if (abertoPor) abertoPor.focus({ preventScroll: true });
});

// Deslizar para trocar de foto no celular
let x0 = null;
lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
  x0 = null;
}, { passive: true });

/* ---------- Ano do rodapé ---------- */
$('#ano').textContent = new Date().getFullYear();

/* ---------- Preços atualizados pelo painel ---------- */
fetch('/api/precos')
  .then((r) => { if (!r.ok) throw new Error('Não foi possível carregar os valores.'); return r.json(); })
  .then(({ precos }) => {
    const lista = $('#prices');
    lista.textContent = '';
    precos.forEach((p) => {
      const item = document.createElement('li');
      item.className = 'price';
      const titulo = document.createElement('h3');
      titulo.textContent = p.titulo;
      const valor = document.createElement('p');
      valor.className = 'val';
      valor.textContent = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(p.valor / 100);
      const descricao = document.createElement('p');
      descricao.textContent = p.descricao;
      item.append(titulo, valor, descricao);
      if (p.data_inicio || p.data_fim) {
        const periodo = document.createElement('p');
        periodo.className = 'price-period';
        periodo.textContent = `Válido de ${p.data_inicio ? p.data_inicio.split('-').reverse().join('/') : '—'} até ${p.data_fim ? p.data_fim.split('-').reverse().join('/') : '—'}`;
        item.appendChild(periodo);
      }
      lista.appendChild(item);
    });
  })
  .catch(() => {
    const lista = $('#prices');
    if (lista && !lista.children.length) {
      const item = document.createElement('li');
      item.className = 'price';
      item.textContent = 'Os valores estão temporariamente indisponíveis. Consulte pelo WhatsApp.';
      lista.appendChild(item);
    }
  });

/* ---------- Formulário: valida, monta a mensagem e abre o WhatsApp ---------- */
const form = $('#orcamento');
const campoData = $('#f-data');
const hoje = new Date();
hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset()); // data local, não UTC
campoData.min = hoje.toISOString().split('T')[0];

const erro = (campo, msg) => {
  const alvo = $('#e-' + campo.name);
  if (alvo) alvo.textContent = msg;
  campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
};

const validar = (campo) => {
  const valor = campo.value.trim();
  if (campo.name === 'nome') return erro(campo, valor.length < 2 ? 'Informe seu nome.' : '');
  if (campo.name === 'data') {
    if (!valor) return erro(campo, 'Escolha a data de entrada.');
    return erro(campo, valor < campoData.min ? 'Escolha uma data a partir de hoje.' : '');
  }
  if (campo.name === 'pessoas') {
    const n = Number(valor);
    if (!valor || n < 1) return erro(campo, 'Informe quantas pessoas virão.');
    return erro(campo, n > 60 ? 'Para grupos maiores, fale direto no WhatsApp.' : '');
  }
  return true;
};

['nome', 'data', 'pessoas'].forEach((n) => {
  const c = form.elements[n];
  c.addEventListener('blur', () => validar(c));
  c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') validar(c); });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const campos = ['nome', 'data', 'pessoas'].map((n) => form.elements[n]);
  const invalido = campos.find((c) => !validar(c));
  campos.forEach(validar);
  if (invalido) return invalido.focus();

  const v = (n) => form.elements[n].value.trim();
  const linhas = [
    'Olá! Vi o site do Sítio Vô Eli e Vovó Niltinha e gostaria de saber os valores e a disponibilidade.',
    '',
    'Nome: ' + v('nome'),
    'Data desejada (entrada): ' + v('data').split('-').reverse().join('/'),
    'Nº de pessoas: ' + v('pessoas')
  ];
  if (v('saida')) linhas.push('Data de saída: ' + v('saida').split('-').reverse().join('/'));
  if (v('obs')) linhas.push('Observações: ' + v('obs'));
  window.open(waUrl(linhas.join('\n')), '_blank', 'noopener');
});