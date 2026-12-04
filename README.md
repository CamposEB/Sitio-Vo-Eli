# Sítio Vô Eli e Vovó Niltinha

Site estático (HTML, CSS e JS). Não precisa instalar nada: abra o `index.html`.

## Antes de publicar
1. **WhatsApp:** abra `script.js` e troque `WHATSAPP` (primeira linha de código) pelo número real, no formato `55` + DDD + número, só dígitos.
2. **Endereço do site:** no `index.html`, as tags `og:url` e `og:image` usam `https://camposeb.github.io/Sitio-Vo-Eli/`. Se o repositório ou domínio tiver outro nome, troque nesses dois lugares.

## Publicar no GitHub Pages
```
git init
git add .
git commit -m "Primeira versão do site"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/Sitio-Vo-Eli.git
git push -u origin main
```
Depois: Settings > Pages > Branch `main` > `/ (root)` > Save.

## Estrutura
- `index.html`: conteúdo
- `style.css`: visual
- `script.js`: WhatsApp, galeria e formulário
- `assets/`: fotos em WebP, logo, favicon e `og-image.webp` (prévia ao compartilhar o link)
