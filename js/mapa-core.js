// Tour pelos ambientes: cards de foto (dados em data/ambientes.json).
// Tocar num card abre o dialog com galeria, itens e anterior/próximo.
// Gancho 360°: se ambientes[].tour360 tiver URL, aparece "Ver em 360°"
// e o viewer (js/tour360.js) é carregado sob demanda via import().

export async function iniciarMapa() {
  const grade = document.getElementById('ambientes-grid');
  const painel = document.getElementById('ambiente-painel');
  if (!grade || !painel || grade.dataset.iniciado) return;
  grade.dataset.iniciado = '1';

  let ambientes = [];
  try {
    const r = await fetch('data/ambientes.json');
    if (!r.ok) throw new Error('ambientes');
    ambientes = (await r.json()).ambientes || [];
  } catch {
    grade.innerHTML = '<p class="ambientes-carregando">Não foi possível carregar os ambientes. Veja as fotos na seção O sítio.</p>';
    return;
  }
  grade.innerHTML = '';
  if (!ambientes.length) {
    grade.innerHTML = '<p class="ambientes-carregando">Nenhum ambiente cadastrado no momento.</p>';
    return;
  }

  // Celular usa o WebP leve; desktop usa o JPG de alta qualidade.
  const paraWebp = (src) => (/\.jpe?g$/i.test(src || '') ? src.replace(/\.jpe?g$/i, '.webp') : src);
  const ehMobile = () => matchMedia('(max-width:860px)').matches;


  // Fotos novas vivem embutidas (data URI) em js/fotos-ambientes.js; o caminho
  // assets/*.webp delas NÃO existe no servidor. Resolver antes de atribuir src,
  // senão o navegador recebe HTML (fallback) e mostra só o texto alternativo.
  let fotosCache = null;
  async function resolverFoto(src) {
    if (!src) return src;
    if (!fotosCache) {
      try { fotosCache = (await import('./fotos-ambientes.js?v=20261215-3')).FOTOS_AMBIENTES; }
      catch { fotosCache = null; return src; }
    }
    return fotosCache[src] || src;
  }
  function aplicarFoto(img, src) {
    resolverFoto(src).then((u) => { if (u) img.src = u; });
  }

  const fotoEl = document.getElementById('amb-foto');
  const nomeEl = document.getElementById('amb-nome');
  const descEl = document.getElementById('amb-desc');
  const itensEl = document.getElementById('amb-itens');
  const videoBox = document.getElementById('amb-video');
  const box360 = document.getElementById('amb-360box');
  const btn360 = document.getElementById('amb-360');
  const thumbsBox = document.getElementById('amb-thumbs');
  const cards = [];

  let atual = -1;
  let tourTimer = null;
  const pararTour = () => { if (tourTimer) { clearInterval(tourTimer); tourTimer = null; } };

  const abrirDialog = () => {
    if (typeof painel.showModal === 'function') { if (!painel.open) painel.showModal(); }
    else painel.setAttribute('open', '');
  };
  const fecharDialog = () => {
    if (typeof painel.close === 'function') painel.close();
    else painel.removeAttribute('open');
  };

  function mostrarFoto(src) {
    const amb = ambientes[atual];
    const alvo = src || amb.fotos[0];
    aplicarFoto(fotoEl, ehMobile() ? paraWebp(alvo) : alvo);
    fotoEl.alt = amb.fotoAlt || amb.nome;
    thumbsBox.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('ativo', b.dataset.src === alvo);
    });
  }

  function abrir(i, foco = true) {
    atual = (i + ambientes.length) % ambientes.length;
    const amb = ambientes[atual];
    cards.forEach((c, j) => c.classList.toggle('ativo', j === atual));
    nomeEl.textContent = amb.nome;
    descEl.textContent = amb.descricao || '';
    itensEl.innerHTML = '';
    (amb.itens || []).forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      itensEl.appendChild(li);
    });
    videoBox.innerHTML = '';
    if (amb.video) {
      const v = document.createElement('video');
      v.controls = true; v.preload = 'metadata'; v.playsInline = true;
      v.src = amb.video;
      videoBox.appendChild(v);
    }
    box360.innerHTML = '';
    btn360.hidden = !amb.tour360;
    btn360.onclick = async () => {
      btn360.textContent = 'Carregando 360°…';
      try {
        const { abrirTour360 } = await import('./tour360.js');
        await abrirTour360(amb.tour360, box360);
      } catch {
        box360.innerHTML = '';
      }
      btn360.textContent = 'Ver em 360°';
    };
    thumbsBox.innerHTML = '';
    (amb.fotos || []).forEach((src) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.src = src;
      b.setAttribute('aria-label', `Ver foto de ${amb.nome}`);
      const img = document.createElement('img');
      img.alt = ''; img.loading = 'lazy'; img.width = 64; img.height = 48; img.decoding = 'async'; aplicarFoto(img, paraWebp(src));
      b.appendChild(img);
      b.addEventListener('click', () => mostrarFoto(src));
      thumbsBox.appendChild(b);
    });
    mostrarFoto();
    abrirDialog();
    if (foco) nomeEl.focus({ preventScroll: true });
  }

  function fechar() {
    pararTour();
    videoBox.innerHTML = '';
    box360.innerHTML = '';
    fecharDialog();
    if (atual >= 0 && cards[atual]) cards[atual].focus({ preventScroll: true });
  }

  ambientes.forEach((amb, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'amb-card';
    card.setAttribute('aria-label', `${amb.nome}. Ver fotos e detalhes.`);
    const capa = amb.fotos[0] || '';
    card.innerHTML = `
      <img alt="${amb.fotoAlt || amb.nome}" loading="lazy" width="800" height="600" decoding="async">
      <span class="amb-txt"><h3>${amb.nome}</h3><p>${amb.descricao || ''}</p></span>`;
    aplicarFoto(card.querySelector('img'), ehMobile() ? paraWebp(capa) : capa);
    card.addEventListener('click', () => { pararTour(); abrir(i); });
    grade.appendChild(card);
    cards.push(card);
  });

  document.getElementById('amb-fechar')?.addEventListener('click', fechar);
  painel.addEventListener('close', () => { pararTour(); videoBox.innerHTML = ''; box360.innerHTML = ''; });
  document.getElementById('amb-ant')?.addEventListener('click', () => { pararTour(); abrir(atual - 1); });
  document.getElementById('amb-prox')?.addEventListener('click', () => { pararTour(); abrir(atual + 1); });

  document.getElementById('btn-fazer-tour')?.addEventListener('click', () => {
    pararTour();
    abrir(0, false);
    tourTimer = setInterval(() => abrir(atual + 1, false), 4000);
  });
}
