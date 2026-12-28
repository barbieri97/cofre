// Gera a imagem estática da abertura e a de Open Graph a partir da própria cena 3D.
// Com o site rodando:  node scripts/estaticas.mjs http://localhost:3000
import { createRequire } from 'node:module'
import sharp from 'sharp'

const { chromium } = createRequire('/')('playwright')
const url = process.argv[2] ?? 'http://localhost:3000'
const publico = new URL('../public/', import.meta.url).pathname
const navegador = await chromium.launch()

async function abrir(viewport, deviceScaleFactor) {
  const pagina = await navegador.newPage({ viewport, deviceScaleFactor })
  await pagina.goto(url)
  await pagina.locator('.cena-abertura.visivel').waitFor({ timeout: 30000 })
  await pagina.waitForTimeout(1500)
  return pagina
}

const poster = await abrir({ width: 1440, height: 880 }, 2)
await poster.addStyleTag({ content: `
  html, body, .lado { background: transparent !important }
  .topo, .texto, .estatica, main > :not(.abertura), footer { visibility: hidden !important }` })
const png = await poster.locator('.abertura .palco').screenshot({ omitBackground: true })
for (const largura of [560, 1120]) {
  const { size, height } = await sharp(png).resize(largura, largura * 1.25, { fit: 'fill' })
    .webp({ quality: 86, alphaQuality: 90 }).toFile(`${publico}celular-${largura}.webp`)
  console.log('celular', largura, height, size)
}

const og = await abrir({ width: 1200, height: 630 }, 1)
await og.addStyleTag({ content: `
  .topo, .nota, .botao { display: none !important }
  .abertura { min-height: 630px !important; height: 630px } .texto { padding-block: 0 !important }` })
await og.waitForTimeout(500)
await og.screenshot({ path: `${publico}og.png` })
await navegador.close()
