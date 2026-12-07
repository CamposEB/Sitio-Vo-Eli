# Sítio Vô Eli e Vovó Niltinha

## Estrutura
- `index.html`: conteúdo
- `style.css`: visual
- `script.js`: WhatsApp, galeria e formulário
- `assets/`: fotos em WebP, logo, favicon e `og-image.webp` (prévia ao compartilhar o link)
- `functions/`: APIs do Cloudflare Pages para disponibilidade, reservas, preços, usuários e fotos
- `schema.sql`: tabelas do D1
- `wrangler.toml`: bindings para D1 e R2

## Painel administrativo
- Acesse `/painel.html` e entre com o usuário `yago`.
- Em **Acessos**, Yago pode criar o login `campos` e definir a senha inicial sem compartilhá-la pelo chat.
- Em **Reservas**, cadastre cliente e período. Pré-reservas bloqueiam as datas por 48 horas; depois disso, o calendário as libera automaticamente.
- O saldo padrão vence 14 dias antes da entrada e a entrada sugerida é R$ 1.050; ambos podem ser ajustados na reserva.
- Preços com datas de início e fim são exibidos como ofertas sazonais na página pública.
- Fotos são armazenadas no bucket privado `sitio-vo-eli-fotos`; o histórico permite restaurar a imagem anterior.
- As alterações de reservas, preços, calendário e fotos são registradas no histórico; exporte as reservas em CSV para backup.

## Publicação e banco
O projeto é publicado pelo Wrangler em Cloudflare Pages. Para aplicar atualizações ao esquema do banco remoto:

```powershell
npx wrangler d1 execute sitio-vo-eli --remote --file=schema.sql
npx wrangler pages deploy . --project-name=sitio-vo-eli --branch=main
```

O projeto precisa manter os segredos `ADMIN_PASSWORD` e `SESSION_SECRET` no Cloudflare Pages, além dos bindings D1 (`DB`) e R2 (`MEDIA`) definidos em `wrangler.toml`.
