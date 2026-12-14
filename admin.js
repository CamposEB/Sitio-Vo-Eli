/* Painel do Sítio — lógica principal */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const mais = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return iso(x.getFullYear(), x.getMonth(), x.getDate()); };
const dsem = (d) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
const dataBR = (v) => (v ? v.split('-').reverse().join('/') : '—');
const dinheiro = (centavos) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((centavos || 0) / 100);
const realEmCentavos = (v) => Math.round(Number(v) * 100);
const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : '');
const hj = new Date();
const hoje = iso(hj.getFullYear(), hj.getMonth(), hj.getDate());
let ano = hj.getFullYear(), mes = hj.getMonth(), ocup = new Map(), ini = '', fim = '';
let reservas = [], usuarioAtual = '', filtro = 'todas';

/* Cria elementos sem innerHTML (evita injeção de HTML) */
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach((c) => { if (c != null) e.append(c); });
  return e;
};

let tToast;
const aviso = (t) => {
  const e = $('#toast'); e.textContent = t; e.classList.add('on');
  clearTimeout(tToast); tToast = setTimeout(() => e.classList.remove('on'), 2800);
};

const api = async (url, method = 'GET', body) => {
  try {
    const formData = body instanceof FormData;
    const r = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: formData ? {} : { 'content-type': 'application/json' },
      body: body ? (formData ? body : JSON.stringify(body)) : undefined
    });
    let d = {};
    try { d = await r.json(); } catch {}
    if (r.status === 401 && !url.includes('login')) {
      if (!$('#painel').hidden) aviso('Sua sessão expirou. Entre novamente.');
      $('#painel').hidden = true; $('#login').hidden = false;
    }
    return { ok: r.ok, d, status: r.status };
  } catch {
    return { ok: false, d: { erro: 'Falha de conexão. Verifique a internet e tente novamente.' }, status: 0 };
  }
};

/* Desativa o botão enquanto a ação roda (evita clique duplo) */
const emEspera = async (btn, fn) => {
  btn.disabled = true;
  try { return await fn(); } finally { btn.disabled = false; }
};

function confirmar(titulo, texto, rotulo = 'Confirmar') {
  return new Promise((resolve) => {
    const d = $('#confirma-dialog');
    $('#confirma-titulo').textContent = titulo;
    $('#confirma-texto').textContent = texto;
    $('#confirma-ok').textContent = rotulo;
    const fechar = (v) => { d.close(); resolve(v); };
    $('#confirma-ok').onclick = () => fechar(true);
    $('#confirma-cancelar').onclick = () => fechar(false);
    d.oncancel = () => resolve(false);
    d.showModal();
  });
}

/* ───────── Calendário ───────── */
async function carregar() {
  const mesAtual = `${ano}-${pad(mes + 1)}`;
  const [datas, dados] = await Promise.all([
    api(`/api/admin/datas?mes=${mesAtual}`),
    api(`/api/admin/reservas?mes=${mesAtual}`)
  ]);
  if (!datas.ok || !dados.ok) { aviso(datas.d.erro || dados.d.erro || 'Não foi possível carregar o painel.'); return false; }
  ocup = new Map(datas.d.ocupadas.map((o) => [o.data, o.nota || '']));
  reservas = dados.d.reservas;
  $('#login').hidden = true; $('#painel').hidden = false;
  desenhar();
  desenharFinanceiro(dados.d);
  desenharReservas();
  return true;
}

const faixa = () => (ini ? (fim ? (fim < ini ? [fim, ini] : [ini, fim]) : [ini, ini]) : null);

function desenhar() {
  const titulo = new Date(ano, mes, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  $('#titulo').textContent = titulo;
  $('#res-mes-titulo').textContent = titulo;
  const total = new Date(ano, mes + 1, 0).getDate(), f = faixa();
  const g = $('#dias'); g.textContent = '';
  for (let i = 0; i < new Date(ano, mes, 1).getDay(); i++) g.appendChild(el('span', { class: 'vazio' }));
  let nOcup = 0, nLivre = 0, nFds = 0;
  for (let d = 1; d <= total; d++) {
    const data = iso(ano, mes, d), dow = new Date(ano, mes, d).getDay(), oc = ocup.has(data);
    if (oc) nOcup++; else if (data >= hoje) nLivre++;
    if (dow === 5 && data >= hoje && ![0, 1, 2].some((n) => ocup.has(mais(data, n)))) nFds++;
    const noFx = f && data >= f[0] && data <= f[1];
    const b = el('button', {
      type: 'button', 'data-d': data, text: d,
      class: 'dia' + (dow === 0 || dow >= 5 ? ' fds' : '') + (oc ? ' ocup' : '') + (data < hoje ? ' pass' : '') + (data === hoje ? ' hoje' : '') + (noFx ? (data === f[0] || data === f[1] ? ' sel' : ' faixa') : ''),
      'aria-label': `${d}, ${oc ? 'ocupado' : 'livre'}${data === hoje ? ', hoje' : ''}`,
      'aria-pressed': noFx ? 'true' : 'false',
      title: oc ? (ocup.get(data) || 'Ocupado') : null
    });
    g.appendChild(b);
  }
  $('#n-ocup').textContent = nOcup; $('#n-livre').textContent = nLivre; $('#n-fds').textContent = nFds;
  barra();
}

function barra() {
  const f = faixa(), e = $('#barra');
  e.hidden = !f;
  if (!f) return;
  const n = Math.round((new Date(f[1]) - new Date(f[0])) / 864e5) + 1;
  $('#barra-txt').textContent = f[0] === f[1] ? dsem(f[0]) : `${dsem(f[0])} até ${dsem(f[1])} (${n} dias)`;
  if (document.activeElement !== $('#nota')) $('#nota').value = ocup.get(f[0]) || '';
}

async function marcar(de, ate, acao, nota = '') {
  const botao = acao === 'ocupar' ? $('#ocupar') : $('#liberar');
  const r = await emEspera(botao, () => api('/api/admin/datas', 'POST', { de, ate, acao, nota }));
  if (!r.ok) return aviso(r.d.erro || 'Não foi possível salvar.');
  aviso(acao === 'ocupar' ? 'Datas marcadas como ocupadas' : 'Datas liberadas');
  ini = fim = ''; $('#nota').value = '';
  carregar(); carregarHistorico();
}

$('#dias').addEventListener('click', (e) => {
  const d = e.target.closest('.dia')?.dataset.d;
  if (!d) return;
  if (!ini || fim) { ini = d; fim = ''; if (new Date(d + 'T12:00:00').getDay() === 5) fim = mais(d, 2); }
  else if (d === ini) ini = '';
  else fim = d;
  $('#nota').value = '';
  desenhar();
});
const vai = (n) => { mes += n; if (mes > 11) { mes = 0; ano++; } if (mes < 0) { mes = 11; ano--; } carregar(); };
$('#ant').onclick = $('#res-ant').onclick = () => vai(-1);
$('#prox').onclick = $('#res-prox').onclick = () => vai(1);
$('#hoje-btn').onclick = () => { ano = hj.getFullYear(); mes = hj.getMonth(); carregar(); };
$('#cancelar').onclick = () => { ini = fim = ''; desenhar(); };
$('#ocupar').onclick = () => { const f = faixa(); if (f) marcar(f[0], f[1], 'ocupar', $('#nota').value); };
$('#liberar').onclick = () => { const f = faixa(); if (f) marcar(f[0], f[1], 'liberar'); };

/* ───────── Reservas ───────── */
const ROTULO = { 'pre-reserva': 'Pré-reserva', confirmada: 'Confirmada', cancelada: 'Cancelada', expirada: 'Expirada' };
const estadoDe = (r) => r.status_atual || r.status;
const encerrada = (r) => ['cancelada', 'expirada'].includes(estadoDe(r));
const FILTROS = [['todas', 'Todas'], ['pre-reserva', 'Pré-reservas'], ['confirmada', 'Confirmadas'], ['encerradas', 'Encerradas']];
const passaFiltro = (r) => filtro === 'todas' || (filtro === 'encerradas' ? encerrada(r) : estadoDe(r) === filtro);

/* Corrige DDI: 55 só é prefixo quando o número já tem 12+ dígitos */
const waAbrir = (telefone, mensagem) => {
  const d = String(telefone).replace(/\D/g, '');
  const numero = d.length > 11 ? d : '55' + d;
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`, '_blank', 'noopener');
};

function desenharFinanceiro(dados) {
  const f = dados.financeiro, a = dados.anual;
  $('#mes-receita').textContent = dinheiro(f.receita);
  $('#mes-recebido').textContent = dinheiro(f.recebido);
  $('#mes-a-receber').textContent = dinheiro(f.a_receber);
  $('#ano-receita').textContent = dinheiro(a.receita);
  $('#ano-media').textContent = dinheiro(a.quantidade ? Math.round(a.receita / a.quantidade) : 0);
  const alertas = $('#alertas-pagamento');
  alertas.textContent = '';
  alertas.hidden = !dados.alertas.length;
  if (dados.alertas.length) {
    alertas.appendChild(el('strong', { text: 'Saldos atrasados ou vencendo nos próximos 7 dias' }));
    dados.alertas.forEach((r) => {
      const estado = r.vencimento_saldo < hoje ? 'atrasado desde' : 'vence em';
      alertas.appendChild(el('p', { text: `${r.nome}: ${dinheiro(r.valor_total - r.valor_pago)}, ${estado} ${dataBR(r.vencimento_saldo)}` }));
    });
  }
}

function mensagensWA(r, saldo) {
  return [
    ['Confirmação', `Olá, ${r.nome}! Sua reserva do Sítio Vô Eli e Vovó Niltinha para ${dataBR(r.inicio)} a ${dataBR(r.fim)} está confirmada. Qualquer dúvida, estamos à disposição.`],
    ['Pagamento', `Olá, ${r.nome}! Lembrando que há um saldo de ${dinheiro(saldo)} referente à reserva de ${dataBR(r.inicio)}. A data limite é ${dataBR(r.vencimento_saldo)}. Se já pagou, desconsidere esta mensagem.`],
    ['Regras', `Olá, ${r.nome}! Relembramos que o sítio é alugado por inteiro para o grupo informado. Água, gás e limpeza estão inclusos; energia é cobrada conforme consumo. Hóspedes e visitantes extras devem ser combinados antes.`],
    ['Horários', `Olá, ${r.nome}! Sobre sua estadia de ${dataBR(r.inicio)} a ${dataBR(r.fim)}: entrada na sexta-feira a partir das 8h e saída no domingo até as 18h. Horários flexíveis, conforme disponibilidade.`]
  ];
}

function cartaoReserva(r) {
  const estado = estadoDe(r), saldo = Math.max(0, r.valor_total - r.valor_pago);
  const pct = r.valor_total ? Math.min(100, Math.round((r.valor_pago / r.valor_total) * 100)) : 0;
  const d = new Date(r.inicio + 'T12:00:00');
  const noites = Math.round((new Date(r.fim + 'T12:00:00') - d) / 864e5);
  const ativa = !encerrada(r);
  const atraso = ativa && saldo > 0 && r.vencimento_saldo < hoje;
  const expira = r.status === 'pre-reserva' && r.expira_em > Date.now() ? ` (expira ${new Date(r.expira_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })})` : '';

  const wa = el('details', { class: 'menu-wa' },
    el('summary', { class: 'btn sec peq', text: 'WhatsApp' }),
    el('div', { class: 'menu-wa-lista' }, mensagensWA(r, saldo).map(([rotulo, msg]) =>
      el('button', { type: 'button', text: rotulo, onclick: () => { waAbrir(r.whatsapp, msg); wa.open = false; } }))));

  return el('li', { class: 'reserva-item' + (ativa ? '' : ' encerrada') },
    el('div', { class: 'res-data' }, el('b', { text: pad(d.getDate()) }), el('span', { text: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') })),
    el('div', {},
      el('div', { class: 'res-topo' }, el('strong', { text: r.nome }), el('span', { class: `status status-${estado}`, text: (ROTULO[estado] || estado) + expira })),
      el('div', { class: 'res-sub' },
        el('span', { text: `${dataBR(r.inicio)} a ${dataBR(r.fim)}${noites > 0 ? ` (${noites} ${noites === 1 ? 'noite' : 'noites'})` : ''}` }),
        el('span', { text: `${r.pessoas} ${r.pessoas === 1 ? 'pessoa' : 'pessoas'}` }),
        r.ocasiao ? el('span', { text: r.ocasiao }) : null),
      el('div', { class: 'res-fin' },
        el('div', {}, el('small', { text: 'Valor' }), el('b', { text: dinheiro(r.valor_total) })),
        el('div', {}, el('small', { text: 'Pago' }), el('b', { text: dinheiro(r.valor_pago) })),
        el('div', {}, el('small', { text: 'Saldo' }), el('b', { class: saldo > 0 ? 'deve' : 'quitado', text: saldo > 0 ? dinheiro(saldo) : 'Quitado' }))),
      ativa ? el('div', { class: 'res-prog', role: 'img', 'aria-label': `${pct}% pago` }, el('i', { style: `width:${pct}%` })) : null,
      ativa && saldo > 0 ? el('div', { class: 'res-venc' + (atraso ? ' atraso' : ''), text: `${atraso ? 'Atrasado desde' : 'Saldo vence em'} ${dataBR(r.vencimento_saldo)}` }) : null,
      el('div', { class: 'reserva-acoes' }, el('button', { type: 'button', class: 'btn sec peq', text: 'Editar', onclick: () => abrirReserva(r) }), wa)));
}

function desenharReservas() {
  const filtros = $('#filtros-reservas'); filtros.textContent = '';
  FILTROS.forEach(([k, rotulo]) => {
    const n = reservas.filter((r) => k === 'todas' || (k === 'encerradas' ? encerrada(r) : estadoDe(r) === k)).length;
    filtros.appendChild(el('button', { type: 'button', 'aria-pressed': String(filtro === k), text: `${rotulo} (${n})`, onclick: () => { filtro = k; desenharReservas(); } }));
  });
  const lista = $('#lista'); lista.textContent = '';
  const vis = reservas.filter(passaFiltro);
  if (!vis.length) lista.appendChild(el('li', { class: 'vazio-msg', text: reservas.length ? 'Nenhuma reserva neste filtro.' : 'Nenhuma reserva neste mês. Use “Nova reserva” para cadastrar.' }));
  vis.forEach((r) => lista.appendChild(cartaoReserva(r)));
}

/* Fecha o menu do WhatsApp ao clicar fora ou abrir outro */
document.addEventListener('click', (e) => {
  $$('.menu-wa[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
});

function abrirReserva(r = null) {
  $('#erro-reserva').textContent = '';
  $('#f-reserva').reset();
  $('#reserva-id').value = r?.id || '';
  $('#titulo-reserva').textContent = r ? 'Editar reserva' : 'Nova reserva';
  $('#res-nome').value = r?.nome || '';
  $('#res-whatsapp').value = r?.whatsapp || '';
  $('#res-pessoas').value = r?.pessoas || 15;
  $('#res-ocasiao').value = r?.ocasiao || '';
  $('#res-inicio').value = r?.inicio || ini || '';
  $('#res-fim').value = r?.fim || (ini ? mais(ini, 2) : '');
  $('#res-valor').value = r ? (r.valor_total / 100).toFixed(2) : '';
  $('#res-pagamento').value = r?.forma_pagamento || 'Pix';
  $('#res-entrada').value = r ? (r.valor_entrada / 100).toFixed(2) : '1050';
  $('#res-pago').value = r ? (r.valor_pago / 100).toFixed(2) : '0';
  $('#res-vencimento').value = r?.vencimento_saldo || ($('#res-inicio').value ? mais($('#res-inicio').value, -14) : '');
  $('#res-status').value = r?.status_atual === 'expirada' || r?.status === 'cancelada'
    ? 'cancelada' : r?.status === 'confirmada' ? 'confirmada' : 'pre-reserva';
  $('#reserva-dialog').showModal();
}

$('#nova-reserva').onclick = () => abrirReserva();
$('#res-cancelar').onclick = () => $('#reserva-dialog').close();
$('#res-inicio').addEventListener('change', () => {
  if ($('#res-inicio').value) {
    $('#res-fim').value = mais($('#res-inicio').value, 2);
    $('#res-vencimento').value = mais($('#res-inicio').value, -14);
  }
});
$('#f-reserva').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = $('#erro-reserva'); erro.textContent = '';
  if ($('#res-fim').value <= $('#res-inicio').value) { erro.textContent = 'A saída precisa ser depois da entrada.'; return; }
  const zap = $('#res-whatsapp').value.replace(/\D/g, '');
  if (zap.length < 10) { erro.textContent = 'Informe o WhatsApp com DDD, só números.'; return; }
  const body = {
    id: $('#reserva-id').value || undefined,
    nome: $('#res-nome').value.trim(),
    whatsapp: zap,
    pessoas: Number($('#res-pessoas').value),
    ocasiao: $('#res-ocasiao').value.trim(),
    inicio: $('#res-inicio').value,
    fim: $('#res-fim').value,
    valor_total: realEmCentavos($('#res-valor').value),
    forma_pagamento: $('#res-pagamento').value,
    status: $('#res-status').value,
    valor_entrada: realEmCentavos($('#res-entrada').value),
    valor_pago: realEmCentavos($('#res-pago').value),
    vencimento_saldo: $('#res-vencimento').value
  };
  const r = await emEspera($('#res-salvar'), () => api('/api/admin/reservas', body.id ? 'PUT' : 'POST', body));
  if (!r.ok) { erro.textContent = r.d.erro || 'Não foi possível salvar a reserva.'; return; }
  $('#reserva-dialog').close();
  aviso('Reserva salva');
  carregar(); carregarHistorico();
});

/* ───────── Preços ───────── */
function campo(rotulo, nome, tipo, valor, extra = {}) {
  return el('label', { class: 'campo' }, el('span', { text: rotulo }), el('input', { type: tipo, value: valor, 'data-campo': nome, ...extra }));
}
function precoLinha(p = {}) {
  const linha = el('div', { class: 'preco-item', 'data-id': p.id || '' },
    campo('Nome', 'titulo', 'text', p.titulo || '', { maxlength: 80, required: true, placeholder: 'Ex.: Fim de semana' }),
    campo('Valor (R$)', 'valor', 'number', p.valor == null ? '' : (p.valor / 100).toFixed(2), { min: 0, step: '0.01', required: true }),
    campo('Descrição', 'descricao', 'text', p.descricao || '', { maxlength: 200 }),
    campo('Período de', 'data_inicio', 'date', p.data_inicio || ''),
    campo('até', 'data_fim', 'date', p.data_fim || ''),
    el('button', { type: 'button', class: 'btn perigo peq', text: 'Remover', onclick: () => { linha.remove(); precosVazio(); } }));
  return linha;
}
const precosVazio = () => { $('#precos-vazio').hidden = !!$('#lista-precos').children.length; };

async function carregarPrecos() {
  const r = await api('/api/admin/precos');
  if (!r.ok) { aviso(r.d.erro || 'Não foi possível carregar os preços.'); return; }
  const lista = $('#lista-precos'); lista.textContent = '';
  r.d.precos.forEach((p) => lista.appendChild(precoLinha(p)));
  precosVazio();
}
$('#novo-preco').onclick = () => {
  const l = precoLinha(); $('#lista-precos').appendChild(l); precosVazio();
  l.querySelector('input').focus();
};
$('#salvar-precos').onclick = async () => {
  const precos = [];
  for (const it of $$('#lista-precos .preco-item')) {
    const p = { id: it.dataset.id || undefined };
    it.querySelectorAll('[data-campo]').forEach((i) => { p[i.dataset.campo] = i.value.trim(); });
    if (!p.titulo || p.valor === '' || !(Number(p.valor) >= 0)) { it.scrollIntoView({ block: 'center' }); return aviso('Preencha o nome e o valor de todos os preços.'); }
    if (p.data_inicio && p.data_fim && p.data_fim < p.data_inicio) { it.scrollIntoView({ block: 'center' }); return aviso(`“${p.titulo}”: a data final vem antes da inicial.`); }
    p.valor = realEmCentavos(p.valor);
    precos.push(p);
  }
  const r = await emEspera($('#salvar-precos'), () => api('/api/admin/precos', 'PUT', { precos }));
  if (!r.ok) return aviso(r.d.erro || 'Não foi possível salvar os preços.');
  aviso('Preços salvos');
  carregarPrecos(); carregarHistorico();
};

/* ───────── Fotos ───────── */
/* A logo não é editável pelo painel. */
const FOTOS_OCULTAS = new Set(['logo.webp']);
const NOMES_FOTO = { 'hero.webp': 'Capa do site', 'area-gourmet.webp': 'Área gourmet', 'piscina.webp': 'Piscina', 'quarto-casal.webp': 'Quarto de casal', 'lago-palapas.webp': 'Lago e palapas', 'casa-frente.webp': 'Frente da casa' };
const ONDE_FOTO = { 'hero.webp': 'É a primeira imagem que o visitante vê, no topo da página inicial.' };
const rotuloFoto = (n) => NOMES_FOTO[n] || cap(String(n).replace(/\.\w+$/, '').replace(/[-_]+/g, ' '));
const MAX_FOTO = 10 * 1024 * 1024, TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
let fotos = [], fotoAtual = null, urlPrevia = '';
const bust = {};
const srcFoto = (f) => `/assets/${encodeURIComponent(f.nome)}?v=${bust[f.nome] || f.atualizado_em || 0}`;
const tamanho = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
const quando = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

function imgFoto(f, alt) {
  const img = el('img', { src: srcFoto(f), alt, loading: 'lazy' });
  img.onerror = () => img.replaceWith(el('span', { class: 'foto-falha', text: 'Prévia indisponível' }));
  return img;
}

async function carregarFotos() {
  const r = await api('/api/admin/fotos');
  if (!r.ok) { aviso(r.d.erro || 'Não foi possível carregar as fotos.'); return; }
  fotos = r.d.fotos.filter((f) => !FOTOS_OCULTAS.has(f.nome));
  const grade = $('#grade-fotos'); grade.textContent = '';
  if (!fotos.length) grade.appendChild(el('li', { class: 'vazio-msg', text: 'Nenhuma foto disponível para edição.' }));
  fotos.forEach((f) => grade.appendChild(el('li', { class: 'foto-card' },
    el('div', { class: 'foto-img' }, imgFoto(f, `Foto atual: ${rotuloFoto(f.nome)}`)),
    el('div', { class: 'foto-corpo' },
      el('strong', { text: rotuloFoto(f.nome) }),
      el('small', { text: f.atualizado_em ? `Trocada em ${quando(f.atualizado_em)}` : 'Foto original do site' }),
      el('button', { type: 'button', class: 'btn sec peq', text: 'Trocar foto', onclick: () => abrirFoto(f) })))));
}

const placeholderDrop = () => el('span', { class: 'drop-msg' },
  (() => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'ic'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = '<path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>'; return s; })(),
  el('b', { text: 'Escolher nova foto' }), el('span', { text: 'ou arraste o arquivo até aqui' }));

function limparPrevia() {
  if (urlPrevia) URL.revokeObjectURL(urlPrevia);
  urlPrevia = '';
  $('#moldura-nova').replaceChildren(placeholderDrop());
  $('#foto-drop').classList.remove('cheia');
  $('#foto-legenda').textContent = 'Nova foto';
  $('#foto-info').textContent = '';
  $('#foto-aviso').hidden = true;
  $('#erro-foto').textContent = '';
  $('#foto-arquivo').value = '';
  $('#foto-enviar').disabled = true;
}

function abrirFoto(f) {
  fotoAtual = f;
  $('#foto-titulo').textContent = `Trocar foto: ${rotuloFoto(f.nome)}`;
  $('#foto-onde').textContent = (ONDE_FOTO[f.nome] || 'Aparece nas fotos do site.') + ' Prefira fotos na horizontal, de boa qualidade.';
  $('#moldura-atual').replaceChildren(imgFoto(f, `Foto atual: ${rotuloFoto(f.nome)}`));
  limparPrevia();
  $('#foto-dialog').showModal();
}

function escolherFoto(arquivo) {
  const erro = $('#erro-foto'); erro.textContent = '';
  if (!arquivo) return limparPrevia();
  if (!TIPOS_FOTO.includes(arquivo.type)) { limparPrevia(); erro.textContent = 'Formato não aceito. Use JPG, PNG ou WebP.'; return; }
  if (arquivo.size > MAX_FOTO) { limparPrevia(); erro.textContent = `A foto tem ${tamanho(arquivo.size)}. O limite é 10 MB.`; return; }
  if (urlPrevia) URL.revokeObjectURL(urlPrevia);
  urlPrevia = URL.createObjectURL(arquivo);
  const img = el('img', { src: urlPrevia, alt: 'Prévia da nova foto' });
  img.onload = () => {
    const { naturalWidth: w, naturalHeight: h } = img;
    $('#foto-info').textContent = `${arquivo.name}: ${w} × ${h} px, ${tamanho(arquivo.size)}`;
    const av = $('#foto-aviso'), msgs = [];
    if (h > w) msgs.push('Esta foto está na vertical; o site pode cortar partes dela.');
    if (w < 1000) msgs.push('A resolução é baixa e a foto pode ficar sem nitidez em telas grandes.');
    av.textContent = msgs.join(' '); av.hidden = !msgs.length;
  };
  $('#moldura-nova').replaceChildren(img);
  $('#foto-drop').classList.add('cheia');
  $('#foto-legenda').textContent = 'Nova foto (toque para trocar)';
  $('#foto-enviar').disabled = false;
}

$('#foto-arquivo').addEventListener('change', (e) => escolherFoto(e.target.files[0]));
const drop = $('#foto-drop');
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('sobre'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('sobre'); }));
drop.addEventListener('drop', (e) => {
  const arq = e.dataTransfer?.files?.[0]; if (!arq) return;
  const dt = new DataTransfer(); dt.items.add(arq); $('#foto-arquivo').files = dt.files;
  escolherFoto(arq);
});
$('#foto-cancelar').onclick = () => $('#foto-dialog').close();
$('#foto-dialog').addEventListener('close', limparPrevia);
$('#foto-dialog').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

$('#f-foto').addEventListener('submit', async (e) => {
  e.preventDefault();
  const arquivo = $('#foto-arquivo').files[0];
  if (!fotoAtual || !arquivo) return;
  const ok = await confirmar('Publicar esta foto?', `A foto “${rotuloFoto(fotoAtual.nome)}” será trocada no site agora. A anterior fica guardada no histórico.`, 'Publicar');
  if (!ok) return;
  const form = new FormData();
  form.append('nome', fotoAtual.nome);
  form.append('arquivo', arquivo);
  const r = await emEspera($('#foto-enviar'), () => api('/api/admin/fotos', 'POST', form));
  if (!r.ok) { $('#erro-foto').textContent = r.d.erro || 'Não foi possível enviar a foto.'; return; }
  bust[fotoAtual.nome] = Date.now();
  $('#foto-dialog').close();
  aviso('Foto publicada no site');
  carregarFotos(); carregarHistorico();
});

/* ───────── Acessos ───────── */
async function carregarUsuarios() {
  const r = await api('/api/admin/usuarios');
  const form = $('#f-usuario'), lista = $('#lista-usuarios');
  lista.textContent = '';
  if (!r.ok) {
    form.hidden = true;
    lista.appendChild(el('li', { class: 'vazio-msg', text: r.d.erro || 'Você não tem permissão para gerenciar usuários.' }));
    return;
  }
  form.hidden = false;
  r.d.usuarios.forEach((u) => {
    const li = el('li', {}, el('div', { class: 'u-info' }, el('span', { class: 'avatar', text: u.usuario.slice(0, 1) }), el('div', {}, el('strong', { text: u.usuario }), el('small', { text: u.papel }))));
    if (u.usuario !== 'yago' && u.usuario !== usuarioAtual) {
      li.appendChild(el('button', { type: 'button', class: 'btn perigo peq', text: 'Remover', onclick: async () => {
        if (!(await confirmar('Remover acesso?', `${u.usuario} não conseguirá mais entrar no painel.`, 'Remover'))) return;
        const rm = await api(`/api/admin/usuarios?usuario=${encodeURIComponent(u.usuario)}`, 'DELETE');
        if (!rm.ok) return aviso(rm.d.erro || 'Não foi possível remover o acesso.');
        aviso('Acesso removido'); carregarUsuarios(); carregarHistorico();
      } }));
    }
    lista.appendChild(li);
  });
}
$('#f-usuario').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await emEspera(e.submitter || $('#f-usuario button'), () => api('/api/admin/usuarios', 'POST', { usuario: $('#novo-usuario').value.trim().toLowerCase(), senha: $('#nova-senha-usuario').value }));
  if (!r.ok) return aviso(r.d.erro || 'Não foi possível criar o acesso.');
  $('#nova-senha-usuario').value = '';
  aviso('Acesso criado'); carregarUsuarios(); carregarHistorico();
});

/* ───────── Histórico ───────── */
const ENTIDADES = { reserva: 'Reserva', precos: 'Preços', foto: 'Foto', usuario: 'Acesso', datas: 'Calendário' };
async function carregarHistorico() {
  const r = await api('/api/admin/historico');
  if (!r.ok) { aviso(r.d.erro || 'Não foi possível carregar o histórico.'); return; }
  const lista = $('#lista-historico'); lista.textContent = '';
  if (!r.d.historico.length) lista.appendChild(el('li', { class: 'vazio-msg', text: 'Nenhuma alteração registrada ainda.' }));
  r.d.historico.forEach((h) => {
    const alvo = h.entidade === 'foto' ? rotuloFoto(h.entidade_id) : h.entidade === 'usuario' ? h.entidade_id : '';
    const titulo = `${ENTIDADES[h.entidade] || cap(h.entidade)}${alvo ? ` “${alvo}”` : ''}: ${h.acao}`;
    const li = el('li', {}, el('div', { class: 'h-info' },
      el('strong', {}, titulo, h.desfeito_em ? el('span', { class: 'desfeito', text: ' (desfeito)' }) : null),
      el('small', { text: `${new Date(h.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })} por ${h.usuario}` })));
    const podeDesfazer = !h.desfeito_em && (['reserva', 'precos', 'foto'].includes(h.entidade) || (h.entidade === 'usuario' && h.acao === 'criado'));
    if (podeDesfazer) {
      li.appendChild(el('button', { type: 'button', class: 'btn sec peq', text: 'Desfazer', onclick: async () => {
        if (!(await confirmar('Desfazer esta alteração?', titulo, 'Desfazer'))) return;
        const undo = await api('/api/admin/historico', 'POST', { id: h.id });
        if (!undo.ok) return aviso(undo.d.erro || 'Não foi possível desfazer.');
        bust['*'] = Date.now(); fotos.forEach((f) => { bust[f.nome] = Date.now(); });
        aviso('Alteração desfeita'); carregar(); carregarPrecos(); carregarFotos(); carregarUsuarios(); carregarHistorico();
      } }));
    }
    lista.appendChild(li);
  });
}
$('#atualizar-historico').onclick = carregarHistorico;

/* ───────── Login, senha e sessão ───────── */
$('#ver').onclick = () => {
  const s = $('#senha'), mostrar = s.type === 'password';
  s.type = mostrar ? 'text' : 'password';
  $('#ver').textContent = mostrar ? 'Ocultar' : 'Mostrar';
  $('#ver').setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
};

async function iniciar() {
  await carregar();
  carregarPrecos(); carregarFotos(); carregarUsuarios(); carregarHistorico();
}

$('#f-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await emEspera($('#entrar'), () => api('/api/admin/login', 'POST', { usuario: $('#usuario').value, senha: $('#senha').value }));
  $('#erro-login').textContent = r.ok ? '' : r.d.erro || 'Erro ao entrar.';
  if (r.ok) {
    usuarioAtual = $('#usuario').value.trim().toLowerCase();
    $('#usuario-atual').textContent = usuarioAtual;
    $('#senha').value = '';
    await iniciar();
  }
});
$('#sair').onclick = async () => { await api('/api/admin/login', 'DELETE'); location.reload(); };

$('#trocar-senha').onclick = () => {
  $('#erro-senha').textContent = '';
  $('#f-senha').reset();
  $('#senha-dialog').showModal();
};
$('#senha-cancelar').onclick = () => $('#senha-dialog').close();
$('#f-senha').addEventListener('submit', async (e) => {
  e.preventDefault();
  const atual = $('#senha-atual').value, nova = $('#senha-nova').value;
  if (nova !== $('#senha-confirma').value) { $('#erro-senha').textContent = 'A confirmação não corresponde à nova senha.'; return; }
  const r = await emEspera(e.submitter || $('#f-senha button[type=submit]'), () => api('/api/admin/senha', 'POST', { atual, nova }));
  $('#erro-senha').textContent = r.ok ? '' : r.d.erro || 'Não foi possível alterar a senha.';
  if (r.ok) { $('#senha-dialog').close(); aviso('Senha alterada com sucesso'); }
});

api('/api/admin/login').then(async (r) => {
  if (!r.ok) { $('#login').hidden = false; return; }
  usuarioAtual = r.d.usuario;
  $('#usuario-atual').textContent = usuarioAtual;
  await iniciar();
});