// Viewer 360° sob demanda (só é importado ao clicar em "Ver em 360°").
// Hoje nenhum ambiente tem tour360 preenchido, então este módulo não roda.
// Para ativar: coloque a URL de uma imagem equirretangular no campo
// tour360 do ambiente em data/ambientes.json (ver README).

function carregarScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

export async function abrirTour360(urlPanorama, container) {
  container.innerHTML = '';
  const visor = document.createElement('div');
  visor.style.cssText = 'width:100%;aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:#0b2013';
  visor.setAttribute('aria-label', 'Vista panorâmica 360 graus do ambiente');
  container.appendChild(visor);
  try {
    if (!window.pannellum) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css';
      document.head.appendChild(css);
      await carregarScript('https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js');
    }
    window.pannellum.viewer(visor, {
      type: 'equirectangular',
      panorama: urlPanorama,
      autoLoad: true,
      showControls: true
    });
  } catch {
    // Sem rede/CDN: mostra a própria panorâmica como imagem estática.
    const img = document.createElement('img');
    img.src = urlPanorama; img.alt = 'Foto panorâmica do ambiente'; img.loading = 'lazy';
    img.style.cssText = 'width:100%;border-radius:18px';
    container.innerHTML = '';
    container.appendChild(img);
  }
}
