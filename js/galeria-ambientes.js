// Fotos reais dos ambientes (js/fotos-ambientes.js, carregado sob demanda)
// + vídeo do tour (js/video-tour.js, só ao clicar).
let cache = null;
async function fotos() {
  if (!cache) { try { cache = (await import('./fotos-ambientes.js?v=20261215-3')).FOTOS_AMBIENTES; } catch { return {}; } }
  return cache;
}
async function resolver(img) {
  const chave = img.dataset.foto; if (!chave || img.dataset.ok) return;
  const mapa = await fotos();
  if (mapa[chave]) { img.src = mapa[chave]; img.dataset.ok = '1'; }
}
const imgs = Array.from(document.querySelectorAll('img[data-foto]'));
// Não depender só do observer: resolve já as próximas da tela e usa o
// observer + uma varredura tardia como rede de segurança (mobile/lento).
function pertoDaTela(img) {
  const r = img.getBoundingClientRect();
  return r.top < innerHeight + 600 && r.bottom > -600;
}
imgs.filter(pertoDaTela).forEach(resolver);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); resolver(e.target); }
  }), { rootMargin: '600px' });
  imgs.forEach((i) => io.observe(i));
} else imgs.forEach(resolver);
setTimeout(() => imgs.filter((i) => !i.dataset.ok && pertoDaTela(i)).forEach(resolver), 2500);
addEventListener('scroll', () => {
  imgs.filter((i) => !i.dataset.ok && pertoDaTela(i)).forEach(resolver);
}, { passive: true });

// Miniaturas do card trocam a foto principal do quarto.
document.querySelectorAll('.quarto-card').forEach((card) => {
  const principal = card.querySelector('.quarto-foto'); if (!principal) return;
  card.querySelectorAll('.quarto-galeria button').forEach((btn, idx) => {
    if (idx === 0) btn.classList.add('ativa');
    btn.addEventListener('click', async () => {
      const mapa = await fotos();
      if (mapa[btn.dataset.foto]) principal.src = mapa[btn.dataset.foto];
      card.querySelectorAll('.quarto-galeria button').forEach((b) => b.classList.toggle('ativa', b === btn));
    });
  });
});

// Vídeo: poster + clique; o arquivo só baixa depois do clique.
const btnVideo = document.getElementById('btn-tour-video');
btnVideo?.addEventListener('click', async () => {
  btnVideo.disabled = true;
  const rotulo = btnVideo.querySelector('span'); if (rotulo) rotulo.textContent = 'Carregando o vídeo…';
  try {
    const { VIDEO_TOUR } = await import('./video-tour.js?v=20261215-3');
    const box = document.getElementById('tour-video-box');
    box.innerHTML = `<video controls autoplay playsinline preload="auto" src="${VIDEO_TOUR}"></video>`;
    box.hidden = false; btnVideo.hidden = true;
  } catch {
    btnVideo.disabled = false;
    if (rotulo) rotulo.textContent = 'Não foi possível carregar — toque para tentar de novo';
  }
});
