(() => {
  const box = document.getElementById('cal');
  if (!box) return;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const agora = new Date();
  const hoje = iso(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const cache = {};
  let ano = agora.getFullYear(), mes = agora.getMonth(), sel = '';
  const campo = document.getElementById('f-data');
  const aviso = document.getElementById('cal-sel');
  const fdsBox = document.getElementById('cal-fds');
  const br = (d) => d.split('-').reverse().join('/');
  const mais = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return iso(x.getFullYear(), x.getMonth(), x.getDate()); };
  const ocupado = (d) => { const s = cache[d.slice(0, 7)]; return s ? s.has(d) : false; };

  async function dados(chave) {
    if (cache[chave]) return cache[chave];
    const r = await fetch('/api/disponibilidade?mes=' + chave);
    if (!r.ok) throw new Error('falha');
    return (cache[chave] = new Set((await r.json()).ocupadas));
  }
  const proxChave = () => { const x = new Date(ano, mes + 1, 1); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}`; };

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
      const sub = est === 'ocup' ? '<small>ocupado</small>' : '';
      h += `<button type="button" class="cal-dia ${est}${dow === 0 || dow >= 5 ? ' fds' : ''}${data === hoje ? ' hoje' : ''}${data === sel ? ' sel' : ''}" data-d="${data}" aria-label="${d}, ${rot}"${est === 'livre' ? '' : ' disabled'}><span>${d}</span>${sub}</button>`;
    }
    h += '</div>' + (ok ? '' : '<p class="cal-msg">Não foi possível carregar as datas agora. Consulte a disponibilidade pelo WhatsApp.</p>');
    h += '</div>';
    box.innerHTML = h;

    if (!fdsBox) return;
    const chips = [];
    if (ok) for (let d = 1; d <= total; d++) {
      const f = iso(ano, mes, d);
      if (new Date(ano, mes, d).getDay() !== 5 || f < hoje) continue;
      if (![0, 1, 2].some((n) => ocupado(mais(f, n)))) chips.push(`<button type="button" data-f="${f}" class="${f === sel ? 'sel' : ''}">Sex ${pad(d)} a Dom ${mais(f, 2).slice(8)}</button>`);
    }
    fdsBox.innerHTML = ok ? `<h3>Fins de semana livres em ${new Date(ano, mes, 1).toLocaleDateString('pt-BR', { month: 'long' })}</h3>` + (chips.length ? `<div>${chips.join('')}</div>` : '<p>Nenhum fim de semana completo livre neste mês.</p>') : '';
  }

  function escolher(data) {
    sel = data;
    if (campo) { campo.value = sel; campo.dispatchEvent(new Event('input', { bubbles: true })); }
    aviso.hidden = false;
    aviso.innerHTML = `Data escolhida: <strong>${br(sel)}</strong><br><a href="#contato">Pedir valores para esta data →</a>`;
    desenhar();
  }

  const clique = (e) => {
    const n = e.target.closest('[data-n]');
    if (n) { mes += Number(n.dataset.n); if (mes > 11) { mes = 0; ano++; } if (mes < 0) { mes = 11; ano--; } return desenhar(); }
    const d = e.target.closest('.cal-dia.livre'), f = e.target.closest('[data-f]');
    if (d) escolher(d.dataset.d); else if (f) escolher(f.dataset.f);
  };
  box.addEventListener('click', clique);
  if (fdsBox) fdsBox.addEventListener('click', clique);

  document.addEventListener('submit', (e) => {
    if (!campo || e.target.id !== 'orcamento' || !ocupado(campo.value)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    document.getElementById('e-data').textContent = 'Essa data já está ocupada. Escolha outra no calendário.';
    campo.setAttribute('aria-invalid', 'true'); campo.focus();
  }, true);

  desenhar();
})();