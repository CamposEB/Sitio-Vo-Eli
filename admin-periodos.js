// Painel: promoções/datas especiais (periods) e configurações do site (settings).
(() => {
  const $ = (s) => document.querySelector(s);
  const lista = $('#lista-periodos');
  const vazio = $('#periodos-vazio');
  if (!lista) return;
  const br = (d) => (d ? d.split('-').reverse().join('/') : '—');
  const ROTULOS = { promo: 'Promoção', special: 'Data especial', blocked: 'Bloqueado', reserved: 'Reservado' };

  async function api(caminho, opcoes) {
    const r = await fetch(caminho, { credentials: 'same-origin', headers: { 'content-type': 'application/json' }, ...opcoes });
    const corpo = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(corpo.erro || 'Falha na requisição.');
    return corpo;
  }

  async function carregarPeriodos() {
    try {
      const { periodos } = await api('/api/admin/periodos');
      lista.innerHTML = '';
      vazio.hidden = periodos.length > 0;
      periodos.forEach((p) => {
        const li = document.createElement('li');
        const chave = p.kind === 'reserved' || p.kind === 'blocked' ? 'reserved' : p.kind;
        void chave;
        li.innerHTML = `<span><b>${ROTULOS[p.kind] || p.kind}</b> — ${br(p.start_date)} a ${br(p.end_date)}${p.label ? ` · ${p.label}` : ''}${p.discount_percent ? ` · −${p.discount_percent}%` : ''}</span>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn sec peq perigo';
        btn.textContent = 'Excluir';
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          try {
            await api(`/api/admin/periodos?id=${p.id}`, { method: 'DELETE' });
            carregarPeriodos();
          } catch (e) {
            $('#erro-periodo').textContent = e.message;
            btn.disabled = false;
          }
        });
        li.appendChild(btn);
        lista.appendChild(li);
      });
    } catch (e) {
      vazio.hidden = false;
      vazio.textContent = 'Não foi possível carregar os períodos agora. Recarregue a página e tente novamente.';
      void e;
    }
  }

  $('#f-periodo')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const erro = $('#erro-periodo');
    erro.textContent = '';
    const desconto = $('#per-desconto').value.trim();
    const corpo = {
      kind: $('#per-tipo').value,
      label: $('#per-rotulo').value.trim(),
      start_date: $('#per-inicio').value,
      end_date: $('#per-fim').value,
      discount_percent: desconto === '' ? null : Number(desconto),
      modality: $('#per-modalidade').value.trim() || null
    };
    const btn = $('#per-salvar');
    btn.disabled = true;
    try {
      await api('/api/admin/periodos', { method: 'POST', body: JSON.stringify(corpo) });
      e.target.reset();
      carregarPeriodos();
    } catch (err) {
      erro.textContent = err.message;
    }
    btn.disabled = false;
  });

  /* ----- Configurações do site ----- */
  const campos = {
    whatsapp: '#cfg-whatsapp', instagram: '#cfg-instagram',
    aviso_texto: '#cfg-aviso-texto', aviso_validade: '#cfg-aviso-validade',
    hero_frase: '#cfg-hero', historia_resumo: '#cfg-historia'
  };

  async function carregarConfig() {
    try {
      const { configuracoes } = await api('/api/admin/configuracoes');
      Object.entries(campos).forEach(([chave, sel]) => {
        const el = $(sel);
        if (el && configuracoes[chave] != null) el.value = configuracoes[chave];
      });
      const ativo = $('#cfg-aviso-ativo');
      if (ativo) ativo.checked = configuracoes.aviso_ativo === '1';
    } catch { /* mantém os padrões do site */ }
  }

  $('#f-config')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const erro = $('#erro-config');
    const salva = $('#config-salva');
    erro.textContent = '';
    salva.hidden = true;
    const btn = $('#cfg-salvar');
    btn.disabled = true;
    try {
      for (const [chave, sel] of Object.entries(campos)) {
        const valor = $(sel)?.value.trim() || '';
        await api('/api/admin/configuracoes', { method: 'POST', body: JSON.stringify({ chave, valor }) });
      }
      await api('/api/admin/configuracoes', { method: 'POST', body: JSON.stringify({ chave: 'aviso_ativo', valor: $('#cfg-aviso-ativo')?.checked ? '1' : '0' }) });
      salva.hidden = false;
    } catch (err) {
      erro.textContent = err.message;
    }
    btn.disabled = false;
  });

  /* ----- Limpar histórico ----- */
  $('#limpar-historico')?.addEventListener('click', async () => {
    if (!confirm('Apagar todo o histórico de alterações? Esta ação não pode ser desfeita.')) return;
    try {
      await api('/api/admin/historico', { method: 'DELETE' });
      location.reload();
    } catch (e) {
      alert(e.message);
    }
  });

  carregarPeriodos();
  carregarConfig();
})();
