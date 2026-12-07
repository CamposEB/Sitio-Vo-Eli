(() => {
  const box = document.getElementById('cal');
  if (!box) return;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const agora = new Date();
  const hoje = iso(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const cache = {};
  let ano = agora.getFullYear(), mes = agora.getMonth();
  let ini = '', fim = '';
  const campo = document.getElementById('f-data');
  const saida = document.getElementById('f-saida');
  const aviso = document.getElementById('cal-sel');
  const fdsBox = document.getElementById('cal-fds');
  const br = (d) => d.split('-').reverse().join('/');
  const mais = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return iso(x.getFullYear(), x.getMonth(), x.getDate()); };
  const ocupado = (d) => { const s = cache[d.slice(0, 7)]; return s ? s.has(d) : false; };
  const listar = (a, b) => { const l = []; for (let d = a, i = 0; d <= b && i < 400; d = mais(d, 1), i++) l.push(d); return l; };

  async function dados(chave) {
    if (cache[chave]) return cache[chave];
    const r = await fetch('/api/disponibilidade?mes=' + chave);
    if (!r.ok) throw new Error('falha');
    return (cache[chave] = new Set((await r.json()).ocupadas));
  }
  const proxChave = () => { const x = new Date(ano, mes + 1, 1); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}`; };

  // true = período todo livre, false = tem data ocupada, null = não foi possível conferir
  async function periodoLivre(a, b) {
    const dias = listar(a, b);
    try { await Promise.all([...new Set(dias.map((d) => d.slice(0, 7)))].map(dados)); } catch { return null; }
    return !dias.some(ocupado);
  }

  async function desenhar() {
    const chave = `${ano}-${pad(mes + 1)}`;
    let ok = true;
    try { await dados(chave); await dados(proxChave()).catch(() => {}); } catch { ok = false; }
    const primeiro = new Date(ano, mes, 1).getDay();
    const total = new Date(ano, mes + 1, 0).getDate();
    const idx = (ano - agora.getFullYear()) * 12 + mes - agora.getMonth();
    const nomes = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    let h = `<div class="cal-top"><button type="button" data-n="-1" aria-label="Mês anterior"${idx <= 0 ? ' disabled' : ''}>‹</button><strong>${new Date(ano, mes, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</strong><button type="button" data-n="1" aria-label="Próximo mês"${idx >= 11 ? ' disabled' : ''}>›</button></div><div class="cal-body"><div class="cal-sem">`;
    nomes.forEach((n, i) => { h += `<span class="${i === 0 || i >= 5 ? 'fds' : ''}">${n}</span>`; });
    h += '</div><div class="cal-dias">' + '<span class="cal-vazio"></span>'.repeat(primeiro);
    for (let d = 1; d <= total; d++) {
      const data = iso(ano, mes, d), dow = new Date(ano, mes, d).getDay();
      const est = data < hoje ? 'pass' : ok && ocupado(data) ? 'ocup' : 'livre';
      const rot = { pass: 'indisponível', ocup: 'ocupado', livre: 'disponível' }[est];
      const sub = est === 'ocup' ? '<small>ocupado</small>' : data === ini && !fim ? '<small>entrada</small>' : data === ini ? '<small>entrada</small>' : data === fim && fim !== ini ? '<small>saída</small>' : '';
      const ehIni = data === ini, ehFim = !!fim && data === fim;
      const dentro = !!ini && !!fim && data > ini && data < fim;
      const cls = `cal-dia ${est}${dow === 0 || dow >= 5 ? ' fds' : ''}${data === hoje ? ' hoje' : ''}${ehIni || ehFim ? ' sel' : ''}${ehIni ? ' ini' : ''}${ehFim ? ' fim' : ''}${dentro ? ' rng' : ''}`;
      h += `<button type="button" class="${cls}" data-d="${data}" aria-label="${d}, ${rot}${ehIni ? ', entrada' : ''}${ehFim ? ', saída' : ''}"${est === 'livre' ? '' : ' disabled'}><span>${d}</span>${sub}</button>`;
    }
    h += '</div>' + (ok ? '' : '<p class="cal-msg">Não foi possível carregar as datas agora. Consulte a disponibilidade pelo WhatsApp.</p>');
    h += '</div>';
    box.innerHTML = h;

    if (!fdsBox) return;
    const chips = [];
    if (ok) for (let d = 1; d <= total; d++) {
      const f = iso(ano, mes, d);
      if (new Date(ano, mes, d).getDay() !== 5 || f < hoje) continue;
      if (![0, 1, 2].some((n) => ocupado(mais(f, n)))) chips.push(`<button type="button" data-f="${f}" class="${f === ini && mais(f, 2) === fim ? 'sel' : ''}">Sex ${pad(d)} a Dom ${mais(f, 2).slice(8)}</button>`);
    }
    fdsBox.innerHTML = ok ? `<h3>Fins de semana livres em ${new Date(ano, mes, 1).toLocaleDateString('pt-BR', { month: 'long' })}</h3>` + (chips.length ? `<div>${chips.join('')}</div>` : '<p>Nenhum fim de semana completo livre neste mês.</p>') : '';
  }

  function sincronizar() {
    if (campo) { campo.value = ini; campo.dispatchEvent(new Event('input', { bubbles: true })); }
    if (saida) { saida.value = fim; saida.dispatchEvent(new Event('input', { bubbles: true })); }
  }

  function mostrarAviso() {
    aviso.hidden = false;
    aviso.classList.remove('erro');
    if (!ini) { aviso.hidden = true; return; }
    if (!fim) {
      aviso.innerHTML = `Entrada: <strong>${br(ini)}</strong><br>Agora toque na data de saída (ou na mesma data, para um dia só).`;
      return;
    }
    const n = listar(ini, fim).length;
    aviso.innerHTML = ini === fim
      ? `Data escolhida: <strong>${br(ini)}</strong><br><a href="#contato">Pedir valores para esta data →</a>`
      : `Período escolhido: <strong>${br(ini)}</strong> a <strong>${br(fim)}</strong> (${n} dias)<br><a href="#contato">Pedir valores para este período →</a>`;
  }

  function erroAviso(texto) {
    aviso.hidden = false;
    aviso.classList.add('erro');
    aviso.textContent = texto;
  }

  function aplicar() {
    sincronizar();
    mostrarAviso();
    desenhar();
  }

  async function clicarDia(data) {
    // novo período: primeiro toque, período já completo ou data anterior à entrada
    if (!ini || fim || data < ini) { ini = data; fim = ''; return aplicar(); }
    if (data !== ini) {
      const livre = await periodoLivre(ini, data);
      if (livre === null) return erroAviso('Não foi possível conferir o período agora. Consulte pelo WhatsApp.');
      if (!livre) return erroAviso('Esse período inclui datas ocupadas. Escolha outra data de saída.');
    }
    fim = data;
    aplicar();
  }

  const clique = (e) => {
    const n = e.target.closest('[data-n]');
    if (n) { mes += Number(n.dataset.n); if (mes > 11) { mes = 0; ano++; } if (mes < 0) { mes = 11; ano--; } return desenhar(); }
    const d = e.target.closest('.cal-dia.livre'), f = e.target.closest('[data-f]');
    if (d) clicarDia(d.dataset.d);
    else if (f) { ini = f.dataset.f; fim = mais(ini, 2); aplicar(); }
  };
  box.addEventListener('click', clique);
  if (fdsBox) fdsBox.addEventListener('click', clique);

  // Se a pessoa digitar as datas no formulário, o calendário acompanha
  const dosCampos = () => {
    ini = campo ? campo.value : '';
    fim = saida ? saida.value : '';
    if (fim && ini && fim < ini) fim = '';
    if (ini) { const [y, m] = ini.split('-').map(Number); ano = y; mes = m - 1; }
    mostrarAviso();
    desenhar();
  };
  if (campo) campo.addEventListener('change', dosCampos);
  if (saida) saida.addEventListener('change', dosCampos);

  document.addEventListener('submit', (e) => {
    if (!campo || e.target.id !== 'orcamento') return;
    const a = campo.value, b = (saida && saida.value) || a;
    if (!a) return;
    const eSaida = document.getElementById('e-saida');
    if (saida && eSaida) { eSaida.textContent = ''; saida.setAttribute('aria-invalid', 'false'); }
    if (b < a) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (eSaida) eSaida.textContent = 'A saída precisa ser depois da entrada.';
      saida.setAttribute('aria-invalid', 'true'); saida.focus();
      return;
    }
    if (listar(a, b).some(ocupado)) {
      e.preventDefault(); e.stopImmediatePropagation();
      document.getElementById('e-data').textContent = a === b
        ? 'Essa data já está ocupada. Escolha outra no calendário.'
        : 'O período escolhido inclui datas ocupadas. Escolha outro no calendário.';
      campo.setAttribute('aria-invalid', 'true'); campo.focus();
    }
  }, true);

  desenhar();
})();