# Sítio Vô Eli e Vovó Niltinha

Site público + painel administrativo em Cloudflare Pages (Functions + D1 + R2).
HTML/CSS/JS vanilla, mobile first, sem framework. Fechamento apenas pelo WhatsApp.

## Estrutura do site (index.html)

1. **Hero cinematográfico** (100svh) com slideshow de fotos. A consulta de
   datas fica no calendário interativo da seção Datas (item 7). Vídeo
   opcional: basta colocar `assets/hero.mp4` (< 3 MB,
   mudo/em loop) que o `js/hero.js` o carrega automaticamente (nunca com
   `saveData` ou `prefers-reduced-motion`); sem vídeo, vale o slideshow.
2. **Cenas empilhadas**: tela dividida em painel verde de texto + foto com
   `position: sticky` — a próxima desliza por cima e a anterior recua (CSS
   `animation-timeline: view()`, com fallback `IntersectionObserver` em
   `js/cenas.js`, que também faz o parallax leve de 8% só na imagem). No
   celular a foto fica em cima e o painel embaixo.
3. **Nossa História**: linha do tempo horizontal (scroll-snap), fotos em sépia
   que ganham cor ao entrar na tela. Anos marcados como `[PREENCHER]`.
4. **Tour pelos ambientes**: grade de cards com foto de cada ambiente; tocar
   abre um dialog com galeria, itens e anterior/próximo (botão "Fazer o tour"
   passa pelos ambientes automaticamente). Dados em `data/ambientes.json`.
5. **Experiências e modalidades**: galeria horizontal; o card expande com
   capacidade, incluso, condições `[PREENCHER]` e botão "Escolher datas".
   Dados em `data/modalidades.json`.
6. **Estrutura e acomodações**: abas por ambiente (Casa principal, anexo,
   lazer, cozinhas, piscinas, campo) com `<details>`; em seguida, números de
   capacidade/horários em destaque, listas "Pode / Fique atento" (incluso,
   cobrado à parte, regras) e "O que tem no sítio" em três colunas.
7. **Calendário de disponibilidade**: abas de mês, alternância de modalidade,
   seleção de intervalo (dois toques), resumo com stepper de pessoas
   (ideal 15 / máx. 30), pets, observações e valor estimado, terminando em
   mensagem pronta no WhatsApp (`js/mensagem.js`), com estado compartilhado
   (`js/estadoReserva.js`) com os cards de experiência. Feriados nacionais
   gerados no cliente (`js/feriados.js`), datas especiais vindas do painel.
8. **Como chegar**: mapa do Google preguiçoso (só carrega perto da tela),
   foto da placa, botão "Abrir no Maps" e Instagram.

Sem chamadas de reserva repetidas: só o WhatsApp discreto no canto.

## Como rodar local

Requer Node 18+ e o Wrangler (`npx wrangler`).

```powershell
# 1) Banco local (uma vez): schema atual + migration aditiva
npx wrangler d1 execute sitio-vo-eli --local --file=schema.sql
npx wrangler d1 execute sitio-vo-eli --local --file=migrations/0001_init.sql

# 2) Dev server (página + Functions + D1/R2 locais)
npx wrangler pages dev . --port 8788
```

Acesse <http://localhost:8788>. Endpoints para testar:
`/api/disponibilidade?from=2026-12-01&to=2026-12-31` (novo) ou
`/api/disponibilidade?mes=2026-12` (legado, mantido), `/api/site`, `/api/precos`.

Sem variáveis de ambiente locais, o login do painel falha de propósito
(mensagem "Senha do painel não configurada") — defina `ADMIN_PASSWORD` e
`SESSION_SECRET` (ver abaixo) também no `.dev.vars` para testar logado:

```
ADMIN_PASSWORD=troque-esta-senha
SESSION_SECRET=uma-string-aleatoria-bem-longa
```

## Publicar e banco remoto

O projeto é publicado pelo Wrangler em Cloudflare Pages. Segredos
(`ADMIN_PASSWORD`, `SESSION_SECRET`) e bindings (`DB`, `MEDIA` em
`wrangler.toml`) vivem no Cloudflare Pages — **nunca no repositório**.

```powershell
npx wrangler d1 execute sitio-vo-eli --remote --file=migrations/0001_init.sql
npx wrangler pages deploy . --project-name=sitio-vo-eli --branch=main
```

`schema.sql` (tabelas atuais: `datas_ocupadas`, `reservas`, `precos`,
`usuarios`, `configuracoes`, `historico`, `tentativas`) continua sendo a base.
`migrations/0001_init.sql` é **aditiva**: cria `customers`, `periods`,
`prices` e `settings` sem tocar no que já funciona. As APIs públicas toleram a
ausência dessas tabelas (a migration pode ser aplicada depois do deploy).

## Painel administrativo

- Acesse **`/admin`** (redireciona para `/painel.html`) e entre com o usuário
  `yago`. Em **Acessos**, ele pode criar o segundo login (`campos`).
- **Calendário**: marcar/liberar dias (datas ocupadas manuais).
- **Reservas e finanças**: clientes, pré-reservas (48h), valores, CSV.
  Pré-reserva expirada libera as datas automaticamente no calendário público.
- **Preços públicos**: condições exibidas no site (card "Final de semana" e
  valor estimado do calendário usam o menor preço ativo como estimativa).
- **Promoções e avisos** (novo): cadastrar promoções (com % de desconto),
  datas especiais (Réveillon etc.), bloqueios e reservas no modelo novo
  (`periods`) — aparecem seladas no calendário público; e editar WhatsApp,
  Instagram, faixa de aviso do topo (texto/ativo/validade), frase do hero e
  resumo da história (`settings`, lidos por `GET /api/site`).
- **Fotos do site**: troca de imagem por ambiente/cena (R2 privado
  `sitio-vo-eli-fotos`, com histórico para restaurar). Upload em lote fica
  para uma próxima etapa.

Autenticação: senha com PBKDF2 (WebCrypto), sessão em cookie
`HttpOnly; Secure; SameSite=Strict` (7 dias, HMAC com `SESSION_SECRET`),
rate limit de tentativas e middleware em `functions/api/admin/_middleware.js`
validando todas as rotas `/api/admin/*` (menos o login).

**Camada extra opcional (Cloudflare Access):** em Zero Trust → Access →
Applications, crie uma aplicação protegendo `/admin*`, `/painel.html` e
`/api/admin/*` com o e-mail do dono. O login próprio continua funcionando
por baixo; o Access só adiciona uma barreira antes. Não é obrigatório.

## APIs

| Rota | Acesso | Descrição |
|---|---|---|
| `GET /api/disponibilidade?from=&to=` | público | Dias com `status` (livre/reservado/bloqueado), `promo`, `special`. Nunca expõe cliente, telefone ou valores negociados. Cache 45s. |
| `GET /api/disponibilidade?mes=` | público | Formato legado `{ocupadas}`, mantido por compatibilidade. |
| `GET /api/site` | público | WhatsApp, Instagram, aviso ativo e textos editáveis. |
| `GET /api/precos` | público | Condições de pagamento ativas. |
| `/api/admin/*` | sessão | Reservas, datas, preços, fotos, usuários, histórico, `periodos` (CRUD) e `configuracoes` (settings). |

Se `/api/disponibilidade` falhar, o calendário entra em modo
"consulte pelo WhatsApp" sem quebrar a página.

## Tour 360° (futuro, já estruturado)

Cada ambiente em `data/ambientes.json` tem o campo opcional `tour360`.
Preencha com a URL de uma imagem equirretangular (ex.:
`assets/panorama-lago.webp`) que o botão **"Ver em 360°"** aparece sozinho no
painel do ambiente e carrega o Pannellum sob demanda (`js/tour360.js`).
Sem URL, o botão não aparece. Basta adicionar o arquivo e a URL — nenhum
código novo.

## Arquitetura preparada para crescer

Já no lugar: `customers` (clientes), `periods` (reservas/bloqueios/promoções),
`prices` (preço por modalidade/dia da semana — ainda sem uso na UI) e
`settings`. Documentado para depois, **sem implementar agora**:
`payments` (parcelas/baixa), `contracts` (PDF/assinatura) e `automations`
(lembretes). A API pública só devolve `{date, status, modality, promo, special}`.

## Placeholders pendentes do dono

Campos `[PREENCHER]` no site e nos JSONs: anos da história, textos e
condições de day use/casamentos/aniversários/confraternizações/corporativos/
descanso, capacidade para eventos, demais regras, e preços por modalidade
(hoje o valor estimado cobre apenas final de semana/feriados, pelos preços já
cadastrados no painel).
