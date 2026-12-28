// Converte as capturas em WebP e copia o ícone.  node scripts/imagens.mjs
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const TELAS = {
  'orcamento': 'celular-1-orcamento',
  'lancar': 'celular-2-lancar',
  'saldo': 'celular-3-saldo',
  'comparar': 'celular-4-comparar',
  'novo-ano': 'celular-8-novo-ano',
}
const raiz = new URL('../', import.meta.url).pathname
await mkdir(`${raiz}public/telas`, { recursive: true })
for (const [nome, arquivo] of Object.entries(TELAS)) {
  for (const largura of [390, 780]) {
    const { size } = await sharp(`${raiz}capturas/${arquivo}.png`)
      .resize(largura).webp({ quality: 88, effort: 6 }).toFile(`${raiz}public/telas/${nome}-${largura}.webp`)
    console.log(nome, largura, size)
  }
}
// O ícone tem margem larga: recorta o quadro central para continuar legível a 32 px.
await sharp(`${raiz}../assets/icon.png`).extract({ left: 160, top: 145, width: 704, height: 728 })
  .resize(96, 96, { fit: 'cover' }).png().toFile(`${raiz}public/icone.png`)
