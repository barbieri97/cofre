# Site do Cofre

Página estática em Nuxt 4, TypeScript, TresJS e GSAP. Independente do app: tem as próprias dependências.

```bash
cd site
npm install
npm run dev         # http://localhost:3000
npm run build       # gera .output/public
npm run preview     # serve o resultado
npm run lint
npm run typecheck
```

Requer Node 22.22.3 ou superior na linha 22, 24.15 ou superior na linha 24, ou 26 em diante.

## Antes de publicar

- Defina `NUXT_PUBLIC_SITE_URL` no build. Sem ela, não há canonical, a imagem do Open Graph fica
  com endereço relativo e o sitemap aponta para `localhost`.
- Resolva os itens `[PENDENTE]`: `grep -rn PendenteItem app/app.vue`.

## Conteúdo e imagens

Textos, links e a pose do celular em cada tela ficam em `app/data/conteudo.ts`. A versão exibida
vem do `package.json` do app.

Para refazer as imagens, com Playwright disponível globalmente:

```bash
npm run dev --prefix ..                      # app em http://localhost:5173
node scripts/capturas.mjs capturas           # capturas com dados fictícios
node scripts/imagens.mjs                     # converte para WebP
node scripts/estaticas.mjs http://localhost:3000   # imagem da abertura e og.png, com o site rodando
```

## 3D

O celular é geometria em código (`CelularModelo.vue`), sem GLB. Há duas cenas: a abertura e, a
partir de 1024 px, as funcionalidades. O Three.js só é baixado quando a cena é montada; em telas
menores, depois da primeira interação. Sem WebGL 2, com movimento reduzido ou com economia de
dados, ficam as imagens estáticas.
