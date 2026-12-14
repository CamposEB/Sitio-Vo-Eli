// Abas da seção Estrutura (Casa principal, anexo, lazer, cozinhas, piscinas, campo).
const botoes = Array.from(document.querySelectorAll('#tabs-ambientes [data-tab]'));
if (botoes.length) {
  const paineis = Object.fromEntries(botoes.map((b) => [b.dataset.tab, document.getElementById('tab-' + b.dataset.tab)]));
  function selecionar(tab, foco = false) {
    botoes.forEach((b) => {
      const ativo = b.dataset.tab === tab;
      b.setAttribute('aria-selected', String(ativo));
      b.tabIndex = ativo ? 0 : -1;
      if (paineis[b.dataset.tab]) paineis[b.dataset.tab].hidden = !ativo;
    });
    if (foco) botoes.find((b) => b.dataset.tab === tab)?.focus();
  }
  botoes.forEach((b) => b.addEventListener('click', () => selecionar(b.dataset.tab)));
  document.getElementById('tabs-ambientes')?.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const i = botoes.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    const prox = e.key === 'ArrowRight' ? (i + 1) % botoes.length : (i - 1 + botoes.length) % botoes.length;
    selecionar(botoes[prox].dataset.tab, true);
  });
}
