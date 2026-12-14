// Calendário de disponibilidade (peça central).
// - Abas de mês (Jan–Dez) + setas de ano; grade do mês; resumo lateral.
// - Seleção de intervalo com dois toques; nunca cruza dia reservado/bloqueado.
// - Estados: livre, reservado, bloqueado, promo, feriado/data especial, passado
//   (ícone + texto, nunca só cor). Teclado: setas movem entre os dias.
// - Dados: GET /api/disponibilidade?from=&to= (cache por ano). Se a API
//   falhar, o calendário segue em modo "consulte pelo WhatsApp".
// - O estado é compartilhado com a barra do hero via estadoReserva.js.
import { feriados } from './feriados.js';
import { obterEstado, definir, assinar, carregarPrecos, valorEstimado } from './estadoReserva.js';
import { montarMensagem, urlWhatsApp } from './mensagem.js';

const $ = (s) => document.querySelector(s);
const grade = $('#cal-grade');
const titulo = $('#cal-titulo');
const mesesBox = $('#cal-meses');
const modBox = $('#cal-modalidades');
if (!grade || !mesesBox || !modBox) throw new Error('calendário ausente');

const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const hojeData = new Date();
const hoje = iso(hojeData.getFullYear(), hojeData.getMonth(), hojeData.getDate());
const ANO_MIN = hojeData.getFullYear();
const ANO_MAX = ANO_MIN + 2;
const br = (d) => (d ? d.split('-').reverse().join('/') : '');

let anoVisao = ANO_MIN;
let mesVisao = hojeData.getMonth();
let modalidades = [];
const regiao = new Map(); // ano -> { dias: Map<iso,day>, ok: boolean }
const cacheFeriados = new Map();

function feriadosDe(ano) {
  if (!cacheFeriados.has(ano)) cacheFeriados.set(ano, feriados(ano));
  return cacheFeriados.get(ano);
}

async function garantirAno(ano) {
  if (regiao.has(ano)) return regiao.get(ano);
  const entrada = { dias: new Map(), ok: true };
  regiao.set(ano, entrada);
  try {
    const r = await fetch(`/api/disponibilidade?from=${ano}-01-01&to=${ano}-12-31`, { headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error('api');
    const corpo = await r.json();
    if (corpo.apiOk === false) entrada.ok = false;
    (corpo.days || []).forEach((d) => entrada.dias.set(d.date, d));
  } catch {
    entrada.ok = false;
  }
  return entrada;
}

function diaInfo(dataISO) {
  const ano = Number(dataISO.slice(0, 4));
  const reg = regiao.get(ano);
  const api = reg ? reg.dias.get(dataISO) : null;
  let status = api ? api.status : 'livre';
  if (dataISO < hoje) status = 'passado';
  const feriado = feriadosDe(ano).get(dataISO) || null;
  const special = api ? api.special : null;
  const promo = api ? api.promo : null;
  return { status, feriado, special, promo };
}

function listar(a, b) {
  const lista = [];
  const d = new Date(a + 'T12:00:00');
  const fim = new Date(b + 'T12:00:00');
  for (let i = 0; d <= fim && i < 400; i++) { lista.push(iso(d.getFullYear(), d.getMonth(), d.getDate())); d.setDate(d.getDate() + 1); }
  return lista;
}

function intervaloLivre(a, b) {
  const regA = regiao.get(Number(a.slice(0, 4)));
  if (regA && !regA.ok) return null; // não deu para conferir
  return !listar(a, b).some((d) => ['reservado', 'bloqueado', 'passado'].includes(diaInfo(d).status));
}

const NOMES_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const NOMES_DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function desenharAbas() {
  mesesBox.innerHTML = '';
  NOMES_MES.forEach((nome, m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = nome;
    b.dataset.mes = String(m);
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(m === mesVisao));
    if (anoVisao === ANO_MIN && m < hojeData.getMonth()) b.classList.add('passado-mes');
    b.addEventListener('click', () => { mesVisao = m; desenhar(); });
    mesesBox.appendChild(b);
  });
  const ant = $('#cal-ano-ant'), prox = $('#cal-ano-prox');
  if (ant) ant.disabled = (anoVisao === ANO_MIN && mesVisao <= hojeData.getMonth());
  if (prox) prox.disabled = (anoVisao === ANO_MAX && mesVisao >= 11);
}

// Setas navegam mês a mês (cruzando o ano só ao passar de dez -> jan).
function mudarMes(delta) {
  let m = mesVisao + delta;
  let a = anoVisao;
  if (m > 11) { m = 0; a++; }
  if (m < 0) { m = 11; a--; }
  if (a < ANO_MIN || a > ANO_MAX) return;
  if (a === ANO_MIN && m < hojeData.getMonth()) return;
  anoVisao = a;
  mesVisao = m;
  desenhar();
}

function desenharGrade() {
  const e = obterEstado();
  const primeiro = new Date(anoVisao, mesVisao, 1).getDay();
  const total = new Date(anoVisao, mesVisao + 1, 0).getDate();
  const rotuloMes = new Date(anoVisao, mesVisao, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  titulo.textContent = rotuloMes.charAt(0).toUpperCase() + rotuloMes.slice(1);
  let h = '<div class="cal-sem">' + NOMES_DIA.map((n, i) => `<span class="${i === 0 || i >= 5 ? 'fds' : ''}">${n}</span>`).join('') + '</div><div class="cal-dias">';
  h += '<span class="cal-vazio" aria-hidden="true"></span>'.repeat(primeiro);
  for (let d = 1; d <= total; d++) {
    const data = iso(anoVisao, mesVisao, d);
    const dow = new Date(anoVisao, mesVisao, d).getDay();
    const info = diaInfo(data);
    const ehIni = data === e.entrada;
    const ehFim = !!e.saida && data === e.saida;
    const dentro = !!e.entrada && !!e.saida && data > e.entrada && data < e.saida;
    const indisponivel = ['reservado', 'bloqueado', 'passado'].includes(info.status);
    const partes = [new Date(anoVisao, mesVisao, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })];
    partes.push({ livre: 'livre', reservado: 'reservado', bloqueado: 'bloqueado temporariamente', passado: 'data passada' }[info.status]);
    if (info.promo) partes.push(info.promo.discountPercent ? `promoção de ${info.promo.discountPercent}%` : 'promoção');
    if (info.special) partes.push(info.special.label);
    else if (info.feriado) partes.push(`feriado: ${info.feriado}`);
    if (ehIni) partes.push('entrada selecionada');
    if (ehFim) partes.push('saída selecionada');
    const cls = ['cal-dia', info.status];
    if (dow === 0 || dow >= 5) cls.push('fds');
    if (info.status === 'livre' && info.promo) cls.push('promo');
    if (info.special || info.feriado) cls.push('esp');
    if (data === hoje) cls.push('hoje');
    if (ehIni || ehFim) cls.push('sel');
    if (dentro) cls.push('rng');
    let tag = '';
    let ico = '';
    if (ehIni) tag = '<small class="d-tag">entrada</small>';
    else if (ehFim) tag = '<small class="d-tag">saída</small>';
    else if (info.promo) tag = `<small class="d-tag">${info.promo.discountPercent ? '-' + info.promo.discountPercent + '%' : 'promo'}</small>`;
    if (info.special || info.feriado) ico += '<span class="d-ico l" aria-hidden="true">★</span>';
    if (info.promo) ico += '<span class="d-ico r" aria-hidden="true">%</span>';
    if (info.status === 'bloqueado') ico += '<span class="d-ico r" aria-hidden="true">⊘</span>';
    h += `<button type="button" class="${cls.join(' ')}" data-d="${data}" aria-label="${partes.join(', ')}"${indisponivel ? ' disabled' : ''}><span class="d-num">${d}</span>${ico}${tag}</button>`;
  }
  h += '</div>';
  grade.innerHTML = h;
  const reg = regiao.get(anoVisao);
  const aviso = $('#cal-api-aviso');
  if (aviso) aviso.hidden = !(reg && !reg.ok);
}

async function desenhar() {
  desenharAbas();
  await Promise.all([garantirAno(anoVisao), garantirAno(anoVisao + 1).catch(() => {})]);
  desenharGrade();
  desenharResumo(obterEstado());
}

function mostrarErro(texto) {
  const erro = $('#resumo-erro');
  if (!erro) return;
  if (!texto) { erro.hidden = true; erro.textContent = ''; return; }
  erro.textContent = texto;
  erro.hidden = false;
}

function modalidadeAtual() {
  return modalidades.find((m) => m.id === obterEstado().modalidade) || modalidades[0] || null;
}

function desenharModalidades() {
  modBox.innerHTML = '';
  modalidades.forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = m.nomeCurto || m.nome;
    b.dataset.mod = m.id;
    b.setAttribute('aria-pressed', String(m.id === obterEstado().modalidade));
    b.addEventListener('click', () => { definir({ modalidade: m.id }); mostrarErro(''); });
    modBox.appendChild(b);
  });
}

function valorDaSelecao(e) {
  if (!e.entrada) return null;
  const fim = e.saida || e.entrada;
  let desconto = 0;
  let sextas = 0;
  listar(e.entrada, fim).forEach((d) => {
    const p = diaInfo(d).promo;
    if (p && p.discountPercent && p.discountPercent > desconto) desconto = p.discountPercent;
    if (new Date(d + 'T12:00:00').getDay() === 5) sextas++;
  });
  return valorEstimado({
    modalidade: e.modalidade, entrada: e.entrada,
    descontoPercent: desconto || undefined, finsDeSemana: Math.max(1, sextas)
  });
}

function avisoRegras(e) {
  const m = modalidadeAtual();
  if (!m || !e.entrada) return '';
  const r = m.regras || {};
  const avisos = [];
  if (Array.isArray(r.entradaDias) && r.entradaDias.length) {
    const dow = new Date(e.entrada + 'T12:00:00').getDay();
    if (!r.entradaDias.includes(dow)) avisos.push('Neste pacote a entrada é na sexta-feira.');
  }
  if (e.saida && r.minNoites) {
    const noites = Math.round((new Date(e.saida + 'T12:00:00') - new Date(e.entrada + 'T12:00:00')) / 864e5);
    if (noites < r.minNoites) avisos.push(`Este pacote tem mínimo de ${r.minNoites} noites.`);
  }
  if (r.aviso && !avisos.length) return '';
  if (r.aviso) avisos.unshift(r.aviso + '.');
  return avisos.join(' ');
}

function linkWhatsAppDaConsulta(e) {
  const m = modalidadeAtual();
  const valor = valorDaSelecao(e);
  if (!e.entrada) {
    return { href: urlWhatsApp(e.whatsapp, 'Olá! Vi o site do Sítio Vô Eli e Vovó Niltinha e gostaria de saber os valores e a disponibilidade.'), valor };
  }
  const texto = montarMensagem({
    entrada: e.entrada, saida: e.saida || e.entrada,
    pessoas: e.pessoas, modalidade: e.modalidade,
    modalidadeNome: m ? m.nome : e.modalidade,
    pets: e.pets, obs: e.obs, valor: valor ? valor.texto : null
  });
  return { href: urlWhatsApp(e.whatsapp, texto), valor };
}

function desenharResumo(e) {
  const periodo = $('#resumo-periodo');
  if (!periodo) return;
  if (!e.entrada) {
    periodo.textContent = 'Toque em uma data livre para começar.';
  } else if (!e.saida) {
    periodo.innerHTML = `Entrada: <strong>${br(e.entrada)}</strong><br>Agora toque na data de saída (ou na mesma data, para um dia só).`;
  } else if (e.entrada === e.saida) {
    periodo.innerHTML = `Data: <strong>${br(e.entrada)}</strong> · 1 dia`;
  } else {
    const dias = listar(e.entrada, e.saida).length;
    periodo.innerHTML = `De <strong>${br(e.entrada)}</strong> a <strong>${br(e.saida)}</strong> · ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
  }

  const num = $('#pess-num');
  if (num) num.textContent = String(e.pessoas);
  const pessAviso = $('#pess-aviso');
  if (pessAviso) pessAviso.hidden = !(e.pessoas > 15);
  const menos = $('#pess-menos'), mais = $('#pess-mais');
  if (menos) menos.disabled = e.pessoas <= 1;
  if (mais) mais.disabled = e.pessoas >= 30;

  const petsSim = $('#pets-sim'), petsNao = $('#pets-nao');
  if (petsSim) petsSim.setAttribute('aria-pressed', String(e.pets));
  if (petsNao) petsNao.setAttribute('aria-pressed', String(!e.pets));

  const obs = $('#resumo-obs');
  if (obs && document.activeElement !== obs && obs.value !== e.obs) obs.value = e.obs;

  const { href, valor } = linkWhatsAppDaConsulta(e);
  const btn = $('#btn-whats-cal');
  if (btn) {
    btn.href = href;
    btn.classList.toggle('desativado', !e.entrada);
    btn.setAttribute('aria-disabled', String(!e.entrada));
  }
  const valorEl = $('#resumo-valor');
  if (valorEl) valorEl.textContent = valor ? valor.texto : 'Sob consulta';

  const regrasEl = $('#resumo-regras');
  if (regrasEl) {
    const aviso = avisoRegras(e);
    regrasEl.textContent = aviso;
    regrasEl.hidden = !aviso;
  }

  modBox.querySelectorAll('button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.mod === e.modalidade));
  });
}

/* ---------- Interações ---------- */
function aoClicarDia(data) {
  const e = { ...obterEstado() };
  if (!e.entrada || (e.entrada && e.saida) || data < e.entrada) {
    definir({ entrada: data, saida: '' });
    mostrarErro('');
    desenharGrade();
    return;
  }
  if (data === e.entrada) {
    definir({ saida: data });
    mostrarErro('');
    desenharGrade();
    return;
  }
  const livre = intervaloLivre(e.entrada, data);
  if (livre === null) {
    // Disponibilidade não carregada (modo "consulte pelo WhatsApp", já
    // avisado no topo do calendário): deixa selecionar sem erro vermelho.
    mostrarErro('');
    definir({ saida: data });
  } else if (!livre) {
    mostrarErro('Esse período inclui dias reservados ou bloqueados. Escolha outra data de saída.');
    return;
  } else {
    mostrarErro('');
    definir({ saida: data });
  }
  desenharGrade();
}

grade.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.cal-dia[data-d]');
  if (btn && !btn.disabled) aoClicarDia(btn.dataset.d);
});

// Teclado: setas movem o foco entre dias livres (como um date picker).
grade.addEventListener('keydown', (ev) => {
  const atualBtn = ev.target.closest('.cal-dia[data-d]');
  if (!atualBtn) return;
  const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[ev.key];
  if (!delta) return;
  ev.preventDefault();
  let alvoData = atualBtn.dataset.d;
  for (let i = 0; i < 40; i++) {
    const d = new Date(alvoData + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    alvoData = iso(d.getFullYear(), d.getMonth(), d.getDate());
    if (alvoData.startsWith(String(anoVisao) + '-' + pad(mesVisao + 1))) {
      const destino = grade.querySelector(`.cal-dia[data-d="${alvoData}"]:not([disabled])`);
      if (destino) { destino.focus(); return; }
    } else {
      return;
    }
  }
});

// Abas de mês: setas ←/→ também navegam mês a mês.
mesesBox.addEventListener('keydown', (ev) => {
  if (!['ArrowRight', 'ArrowLeft'].includes(ev.key)) return;
  ev.preventDefault();
  mudarMes(ev.key === 'ArrowRight' ? 1 : -1);
  mesesBox.querySelector(`button[data-mes="${mesVisao}"]`)?.focus();
});

// Setas laterais: mês anterior / mês seguinte (nunca pulam de ano direto).
$('#cal-ano-ant')?.addEventListener('click', () => mudarMes(-1));
$('#cal-ano-prox')?.addEventListener('click', () => mudarMes(1));

$('#pess-menos')?.addEventListener('click', () => definir({ pessoas: Math.max(1, obterEstado().pessoas - 1) }));
$('#pess-mais')?.addEventListener('click', () => definir({ pessoas: Math.min(30, obterEstado().pessoas + 1) }));
$('#pets-sim')?.addEventListener('click', () => definir({ pets: true }));
$('#pets-nao')?.addEventListener('click', () => definir({ pets: false }));
$('#resumo-obs')?.addEventListener('input', (ev) => definir({ obs: ev.target.value }));

/* ---------- Estado compartilhado (hero/cards -> calendário e vice-versa) ---------- */
assinar((e) => {
  desenharResumo(e);
  // Se a entrada mudou por fora (barra do hero / card de experiência),
  // navega o calendário para o mês dela.
  if (e.entrada) {
    const y = Number(e.entrada.slice(0, 4)), m = Number(e.entrada.slice(5, 7)) - 1;
    if (y !== anoVisao || m !== mesVisao) {
      anoVisao = Math.min(ANO_MAX, Math.max(ANO_MIN, y));
      mesVisao = m;
      desenhar();
      return;
    }
  }
  desenharGrade();
});

/* ---------- Inicialização ---------- */
carregarPrecos();
fetch('data/modalidades.json')
  .then((r) => r.json())
  .then((d) => { modalidades = Array.isArray(d.modalidades) ? d.modalidades : []; desenharModalidades(); desenharResumo(obterEstado()); })
  .catch(() => { modalidades = []; });
desenhar();
