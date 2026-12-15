// Galeria horizontal de experiências (data/modalidades.json).
// Tocar num card expande os detalhes; "Escolher datas" preenche a
// modalidade no estado compartilhado e rola para o calendário.
import { definir, carregarPrecos, obterEstado, formatarBRL } from './estadoReserva.js';

const track = document.getElementById('exp-track');
const dialog = document.getElementById('modalidade-dialog');
if (!track || !dialog) throw new Error('estrutura ausente');

let modalidades = [];
let escolhida = null;

function capacidadeTexto(m) {
  if (m.capacidadeIdeal && m.capacidadeMaxima) {
    return m.capacidadeIdeal === m.capacidadeMaxima
      ? `Capacidade: até ${m.capacidadeMaxima} pessoas`
      : `Capacidade ideal: ${m.capacidadeIdeal} · comporta até ${m.capacidadeMaxima} pessoas`;
  }
  return 'Capacidade do evento: combine pelo WhatsApp';
}

const semPreencher=(v)=>(v||[]).filter((x)=>!/PREENCHER/.test(x));
function listaDe(valores) {
  return semPreencher(valores).map((v) => `<li>${v}</li>`).join('');
}
let fotosEventos=null; let fotosAmbientes=null;
async function resolverFoto(src){
  if(!src) return src;
  if(src.includes('casamento-')||src.includes('aniversario-')){
    if(!fotosEventos){ try{ fotosEventos=(await import('./fotos-eventos.js')).FOTOS_EVENTOS; }catch{ fotosEventos={}; } }
    return fotosEventos[src]||src;
  }
  if(!fotosAmbientes){ try{ fotosAmbientes=(await import('./fotos-ambientes.js?v=20261215-3')).FOTOS_AMBIENTES; }catch{ fotosAmbientes={}; } }
  return fotosAmbientes[src]||src;
}

// Celular usa o WebP leve; desktop usa o JPG de alta qualidade.
function paraWebp(src) {
  return /\.jpe?g$/i.test(src || '') ? src.replace(/\.jpe?g$/i, '.webp') : src;
}
function ehMobile() { return matchMedia('(max-width:860px)').matches; }
function fotoResposta(m) {
  const alt = m.fotoAlt || '';
  if (/\.jpe?g$/i.test(m.foto || '')) {
    return `<picture><source media="(max-width:860px)" srcset="${paraWebp(m.foto)}"><img src="${m.foto}" alt="${alt}" loading="lazy" width="800" height="1000" decoding="async"></picture>`;
  }
  return `<img src="${m.foto || ''}" alt="${alt}" loading="lazy" width="800" height="1000" decoding="async">`;
}

async function renderGaleria(m){
  const box=document.getElementById('mod-galeria'); if(!box) return;
  const gal=m.galeria||[]; box.innerHTML=''; box.hidden=!gal.length; if(!gal.length) return;
  for(const src of gal){ const u=await resolverFoto(src); const im=document.createElement('img'); im.src=u; im.alt=m.nome+' no sítio'; im.loading='lazy'; im.addEventListener('click',()=>{document.getElementById('mod-foto').src=u;}); box.appendChild(im); }
}
async function renderPrecos(m) {
  const box = document.getElementById('mod-precos');
  if (!box) return;
  box.innerHTML = '';
  if (m.id !== 'final-de-semana') return;
  const precos = await carregarPrecos();
  if (!precos.length) return;
  const itens = precos.map((p) => {
    const periodo = (p.data_inicio || p.data_fim)
      ? `<br><small>Válido de ${p.data_inicio || '—'} até ${p.data_fim || '—'}</small>` : '';
    return `<li><strong>${p.titulo}</strong> — ${formatarBRL(p.valor)}${p.descricao ? `<br><small>${p.descricao}</small>` : ''}${periodo}</li>`;
  }).join('');
  box.innerHTML = `<h4>Valores e pagamento</h4><ul class="mod-precos-lista plain">${itens}</ul>`;
}

function abrirDetalhe(m) {
  escolhida = m;
  const foto = document.getElementById('mod-foto');
  foto.src = ehMobile() ? paraWebp(m.foto || '') : (m.foto || '');
  resolverFoto(m.foto).then((u)=>{ if(u) foto.src=u; });
  renderGaleria(m);
  foto.alt = m.fotoAlt || m.nome;
  document.getElementById('mod-titulo').textContent = m.nome;
  document.getElementById('mod-desc').textContent = m.descricao || '';
  document.getElementById('mod-caps').textContent = capacidadeTexto(m);
  const inc=semPreencher(m.inclui), con=semPreencher(m.condicoes);
  document.getElementById('mod-inclui').innerHTML = listaDe(inc);
  document.getElementById('mod-condicoes').innerHTML = listaDe(con);
  document.getElementById('mod-inclui-titulo').hidden=!inc.length;
  document.getElementById('mod-condicoes-titulo').hidden=!con.length;
  renderPrecos(m);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

document.getElementById('mod-escolher')?.addEventListener('click', () => {
  if (!escolhida) return;
  definir({ modalidade: escolhida.id });
  if (typeof dialog.close === 'function') dialog.close();
  dialog.removeAttribute('open');
  document.getElementById('datas')?.scrollIntoView({ behavior: 'smooth' });
});

let iniciado = false;
function iniciar() {
  if (iniciado) return;
  iniciado = true;
  fetch('data/modalidades.json')
  .then((r) => { if (!r.ok) throw new Error('modalidades'); return r.json(); })
  .then((d) => {
    modalidades = Array.isArray(d.modalidades) ? d.modalidades : [];
    track.innerHTML = '';
    modalidades.forEach((m) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'exp-card';
      card.setAttribute('aria-label', `${m.nome}. Ver detalhes e escolher datas.`);
      card.innerHTML = `
        ${fotoResposta(m)}
        <span class="exp-txt">
          <span>${m.nomeCurto || 'Experiência'}</span>
          <h3>${m.nome}</h3>
          <p>${(m.descricao||'').replace(/\s*\[PREENCHER[^\]]*\]/g,'')}</p>
          <span class="exp-veja">Ver detalhes e escolher datas →</span>
        </span>`;
      card.addEventListener('click', () => abrirDetalhe(m));
      resolverFoto(m.foto).then((u)=>{ const im=card.querySelector('img'); if(im&&u) im.src=u; });
      track.appendChild(card);
    });
    if (!modalidades.length) track.innerHTML = '<p class="exp-carregando">Nenhuma experiência cadastrada no momento.</p>';
    // Se o estado já tinha modalidade (ex.: hero), mantém; senão, primeira opção.
    if (!modalidades.some((m) => m.id === obterEstado().modalidade)) {
      definir({ modalidade: modalidades[0]?.id || 'final-de-semana' });
    }
  })
  .catch(() => {
    track.innerHTML = '<p class="exp-carregando">Não foi possível carregar as experiências agora. Veja as datas no calendário abaixo.</p>';
  });
}

const alvoExp = document.getElementById('experiencias');
if (alvoExp && 'IntersectionObserver' in window) {
  const ioExp = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) { ioExp.disconnect(); iniciar(); }
  }, { rootMargin: '320px' });
  ioExp.observe(alvoExp);
} else {
  iniciar();
}
