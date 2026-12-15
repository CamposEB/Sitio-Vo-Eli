// Carrega o JS do mapa/tour sob demanda, quando a seção entra na tela.
const alvo = document.getElementById('tour');
if (alvo && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    io.disconnect();
    import('./mapa-core.js?v=20261215-3').then((m) => m.iniciarMapa()).catch(() => {});
  }, { rootMargin: '300px' });
  io.observe(alvo);
} else if (alvo) {
  import('./mapa-core.js?v=20261215-3').then((m) => m.iniciarMapa()).catch(() => {});
}
