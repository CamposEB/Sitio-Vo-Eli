// Cenas empilhadas (parallax leve + fallback sem animation-timeline),
// história (sépia -> cor) e carregamento preguiçoso do mapa do Google.
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cenas = Array.from(document.querySelectorAll('.scene'));

/* ---------- Fallback: cena anterior recua quando a seguinte entra ---------- */
const suportaTimeline = CSS.supports && CSS.supports('animation-timeline: view()');
if (!suportaTimeline && 'IntersectionObserver' in window && cenas.length > 1) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (!en.isIntersecting) return;
      const i = cenas.indexOf(en.target);
      cenas.forEach((c, j) => c.classList.toggle('is-behind', j === i - 1));
    });
  }, { threshold: 0.55 });
  cenas.forEach((c) => io.observe(c));
}

/* ---------- Parallax leve só na imagem (6%–10%), via requestAnimationFrame ---------- */
if (!reduzMovimento && cenas.length) {
  let rodando = false;
  const atualizar = () => {
    rodando = false;
    const vh = innerHeight;
    cenas.forEach((cena) => {
      const r = cena.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const img = cena.querySelector('img');
      if (!img) return;
      const progresso = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      const deslocamento = (progresso - 0.5) * vh * 0.08; // até 8% da altura da tela
      img.style.transform = `scale(1.12) translateY(${deslocamento.toFixed(1)}px)`;
    });
  };
  addEventListener('scroll', () => {
    if (!rodando) { rodando = true; requestAnimationFrame(atualizar); }
  }, { passive: true });
  atualizar();
}

/* ---------- História: foto ganha cor ao entrar na tela ---------- */
const cards = document.querySelectorAll('.hist-card');
if ('IntersectionObserver' in window && cards.length) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.35, rootMargin: '0px -10% 0px -10%' });
  cards.forEach((c) => io.observe(c));
} else {
  cards.forEach((c) => c.classList.add('in'));
}

/* ---------- Mapa do Google: carrega só perto da tela ---------- */
const frame = document.getElementById('mapa-frame');
if (frame && frame.dataset.src) {
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { frame.src = frame.dataset.src; io.disconnect(); }
    }, { rootMargin: '240px' });
    io.observe(frame);
  } else {
    frame.src = frame.dataset.src;
  }
}
