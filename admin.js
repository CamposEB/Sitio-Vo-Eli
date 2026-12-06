const $ = (s) => document.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const mais = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return iso(x.getFullYear(), x.getMonth(), x.getDate()); };
const br = (d) => d.split('-').reverse().join('/');
const dsem = (d) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
const hj = new Date();
const hoje = iso(hj.getFullYear(), hj.getMonth(), hj.getDate());
let ano = hj.getFullYear(), mes = hj.getMonth(), ocup = new Map(), ini = '', fim = '';

const aviso = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 2400); };
const api = async (url, method = 'GET', body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  let d = {}; try { d = await r.json(); } catch {}
  if (r.status === 401 && !url.includes('login')) { $('#painel').hidden = true; $('#login').hidden = false; }
  return { ok: r.ok, d };
};

async function carregar() {
  const r = await api(`/api/admin/datas?mes=${ano}-${pad(mes + 1)}`);
  if (!r.ok) return false;
  ocup = new Map(r.d.ocupadas.map((o) => [o.data, o.nota || '']));
  $('#login').hidden = true; $('#painel').hidden = false;
  desenhar();
  return true;
}

const faixa = () => (ini ? (fim ? (fim < ini ? [fim, ini] : [ini, fim]) : [ini, ini]) : null);

function desenhar() {
  $('#titulo').textContent = new Date(ano, mes, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const total = new Date(ano, mes + 1, 0).getDate(), f = faixa();
  const g = $('#dias'); g.textContent = '';
  for (let i = 0; i < new Date(ano, mes, 1).getDay(); i++) g.appendChild(Object.assign(document.createElement('span'), { className: 'vazio' }));
  let nOcup = 0, nLivre = 0, nFds = 0;
  for (let d = 1; d <= total; d++) {
    const data = iso(ano, mes, d), dow = new Date(ano, mes, d).getDay(), oc = ocup.has(data);
    if (oc) nOcup++; else if (data >= hoje) nLivre++;
    if (dow === 5 && data >= hoje && ![0, 1, 2].some((n) => ocup.has(mais(data, n)))) nFds++;
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.d = data; b.textContent = d;
    const noFx = f && data >= f[0] && data <= f[1];
    b.className = 'dia' + (dow === 0 || dow >= 5 ? ' fds' : '') + (oc ? ' ocup' : '') + (data < hoje ? ' pass' : '') + (data === hoje ? ' hoje' : '') + (noFx ? (data === f[0] || data === f[1] ? ' sel' : ' faixa') : '');
    b.setAttribute('aria-label', `${d}, ${oc ? 'ocupado' : 'livre'}`);
    g.appendChild(b);
  }
  $('#n-ocup').textContent = nOcup; $('#n-livre').textContent = nLivre; $('#n-fds').textContent = nFds;

  const l = $('#lista'); l.textContent = '';
  const grupos = [];
  [...ocup].sort().forEach(([data, nota]) => {
    const u = grupos[grupos.length - 1];
    if (u && u.fim === mais(data, -1) && u.nota === nota) u.fim = data; else grupos.push({ ini: data, fim: data, nota });
  });
  if (!grupos.length) { const li = document.createElement('li'); li.className = 'vazio-msg'; li.textContent = 'Nenhuma reserva neste mês.'; l.appendChild(li); }
  grupos.forEach((g2) => {
    const li = document.createElement('li'), t = document.createElement('div'), s = document.createElement('strong'), sm = document.createElement('small'), b = document.createElement('button');
    s.textContent = g2.ini === g2.fim ? dsem(g2.ini) : `${dsem(g2.ini)} → ${dsem(g2.fim)}`;
    sm.textContent = g2.nota || 'Sem observação';
    t.append(s, sm);
    b.textContent = 'Liberar'; b.onclick = () => marcar(g2.ini, g2.fim, 'liberar');
    li.append(t, b); l.appendChild(li);
  });
  barra();
}

function barra() {
  const f = faixa(), el = $('#barra');
  el.hidden = !f;
  if (!f) return;
  const n = Math.round((new Date(f[1]) - new Date(f[0])) / 864e5) + 1;
  $('#barra-txt').textContent = f[0] === f[1] ? dsem(f[0]) : `${dsem(f[0])} → ${dsem(f[1])} (${n} dias)`;
  if (document.activeElement !== $('#nota')) $('#nota').value = ocup.get(f[0]) || '';
}

async function marcar(de, ate, acao, nota = '') {
  const r = await api('/api/admin/datas', 'POST', { de, ate, acao, nota });
  if (!r.ok) return aviso(r.d.erro || 'Não foi possível salvar.');
  aviso(acao === 'ocupar' ? 'Datas marcadas como ocupadas' : 'Datas liberadas');
  ini = fim = ''; $('#nota').value = '';
  carregar();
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
$('#ant').onclick = () => vai(-1);
$('#prox').onclick = () => vai(1);
$('#hoje-btn').onclick = () => { ano = hj.getFullYear(); mes = hj.getMonth(); carregar(); };
$('#cancelar').onclick = () => { ini = fim = ''; desenhar(); };
$('#ocupar').onclick = () => { const f = faixa(); if (f) marcar(f[0], f[1], 'ocupar', $('#nota').value); };
$('#liberar').onclick = () => { const f = faixa(); if (f) marcar(f[0], f[1], 'liberar'); };

$('#ver').onclick = () => {
  const s = $('#senha'), mostrar = s.type === 'password';
  s.type = mostrar ? 'text' : 'password';
  $('#ver').textContent = mostrar ? 'Ocultar' : 'Mostrar';
};
$('#f-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const r = await api('/api/admin/login', 'POST', { usuario: $('#usuario').value, senha: $('#senha').value });
  $('#erro-login').textContent = r.ok ? '' : r.d.erro || 'Erro ao entrar.';
  if (r.ok) { $('#senha').value = ''; carregar(); }
});
$('#sair').onclick = async () => { await api('/api/admin/login', 'DELETE'); location.reload(); };

carregar().then((ok) => { if (!ok) $('#login').hidden = false; });