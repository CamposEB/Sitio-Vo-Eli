(() => {
  const views = { calendario: ['#resumo-cal', '#calendario'], reservas: ['#reservas'], precos: ['#precos'], fotos: ['#fotos'], acessos: ['#acessos'], historico: ['#historico'], periodos: ['#periodos'] };
  const nomes = { calendario: 'Calendário', reservas: 'Reservas e finanças', precos: 'Preços', fotos: 'Fotos do site', acessos: 'Acessos', historico: 'Histórico de alterações', periodos: 'Promoções e avisos' };
  const lateral = document.getElementById('lateral'), scrim = document.getElementById('scrim'), btn = document.getElementById('menu-btn');

  const menu = (abrir) => {
    lateral.classList.toggle('aberto', abrir);
    scrim.hidden = !abrir;
    btn.setAttribute('aria-expanded', String(abrir));
  };

  function ir(v) {
    if (!views[v]) v = 'calendario';
    Object.entries(views).forEach(([k, ids]) => ids.forEach((s) => { document.querySelector(s).hidden = k !== v; }));
    document.querySelectorAll('.menu a').forEach((a) => {
      const on = a.dataset.v === v;
      a.classList.toggle('ativo', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.body.dataset.view = v;
    document.getElementById('titulo-view').textContent = nomes[v];
    document.title = nomes[v] + ' | Painel do Sítio';
    menu(false);
    window.scrollTo(0, 0);
    if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
  }

  document.querySelector('.menu').addEventListener('click', (e) => {
    const a = e.target.closest('a[data-v]');
    if (!a) return;
    e.preventDefault();
    ir(a.dataset.v);
  });
  btn.onclick = () => menu(!lateral.classList.contains('aberto'));
  scrim.onclick = () => menu(false);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
  addEventListener('hashchange', () => ir(location.hash.slice(1)));
  document.getElementById('data-hoje').textContent = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  ir(location.hash.slice(1));
})();