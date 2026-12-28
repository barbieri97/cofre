<script setup lang="ts">
// Celular em geometria simples: corpo extrudado, tela com a captura e dois botões.
import { useTres } from '@tresjs/core'
import { gsap } from 'gsap'
import {
  CanvasTexture, ExtrudeGeometry, type Group, Mesh, MeshBasicMaterial,
  PlaneGeometry, Shape, ShapeGeometry, SRGBColorSpace, type Texture, TextureLoader,
} from 'three'
import type { Pose } from '~/data/conteudo'

const props = defineProps<{ telas: string[], indice: number, pose: Pose }>()
const emit = defineEmits<{ pronto: [] }>()

const { invalidate } = useTres()

const LARGURA_TELA = 0.93
const ALTURA_TELA = LARGURA_TELA * 844 / 390 // proporção exata das capturas
const BORDA = 0.035
const PROFUNDIDADE = 0.07
const CHANFRO = 0.012

function retangulo(l: number, a: number, r: number): Shape {
  const x = l / 2
  const y = a / 2
  const s = new Shape()
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

const corpo = new ExtrudeGeometry(
  retangulo(LARGURA_TELA + 2 * (BORDA - CHANFRO), ALTURA_TELA + 2 * (BORDA - CHANFRO), 0.082),
  { depth: PROFUNDIDADE, bevelSize: CHANFRO, bevelThickness: CHANFRO, bevelSegments: 4, curveSegments: 20 },
)
const FRENTE = PROFUNDIDADE + CHANFRO

const formaTela = new ShapeGeometry(retangulo(LARGURA_TELA, ALTURA_TELA, 0.058), 20)
const posicao = formaTela.attributes.position!
const uv = formaTela.attributes.uv!
for (let i = 0; i < posicao.count; i++) {
  uv.setXY(i, posicao.getX(i) / LARGURA_TELA + 0.5, posicao.getY(i) / ALTURA_TELA + 0.5)
}

// Sem iluminação nem tone mapping: a captura aparece com as cores originais.
const materialAtual = new MeshBasicMaterial({ toneMapped: false })
const materialNova = new MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0 })
const telaAtual = new Mesh(formaTela, materialAtual)
const telaNova = new Mesh(formaTela, materialNova)
telaAtual.position.z = FRENTE + 0.001
telaNova.position.z = FRENTE + 0.003
telaNova.visible = false

function texturaSombra(): Texture {
  const tela = document.createElement('canvas')
  tela.width = 256
  tela.height = 512
  const c = tela.getContext('2d')!
  // Desenha fora do quadro e deixa só a sombra: funciona também no Safari.
  c.shadowColor = 'rgba(14, 20, 52, 0.5)'
  c.shadowBlur = 48
  c.shadowOffsetX = 1000
  c.fillRect(-1000 + 62, 70, 132, 372)
  return new CanvasTexture(tela)
}
const sombra = new Mesh(
  new PlaneGeometry(1.9, 2.9),
  new MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, toneMapped: false }),
)
sombra.position.set(-0.08, -0.12, -0.35)
sombra.renderOrder = -1

const carregador = new TextureLoader()
const texturas = new Map<string, Promise<Texture>>()
function carregar(tela: string): Promise<Texture> {
  let promessa = texturas.get(tela)
  if (!promessa) {
    promessa = carregador.loadAsync(`/telas/${tela}-780.webp`).then((t) => {
      t.colorSpace = SRGBColorSpace
      t.anisotropy = 8
      return t
    })
    texturas.set(tela, promessa)
  }
  return promessa
}

const grupo = shallowRef<Group>()
let desmontado = false
let transicao: gsap.core.Tween | undefined

function posicionar(p: Pose, duracao: number) {
  const g = grupo.value
  if (!g) return
  const opcoes = { duration: duracao, ease: 'power3.out', overwrite: true, onUpdate: invalidate }
  gsap.to(g.rotation, { x: p.rx, y: p.ry, z: p.rz, ...opcoes })
  gsap.to(g.position, { y: p.y, ...opcoes })
  gsap.to(g.scale, { x: p.escala, y: p.escala, z: p.escala, ...opcoes })
}

async function trocarTela(indice: number) {
  const textura = await carregar(props.telas[indice]!)
  if (desmontado || indice !== props.indice || materialAtual.map === textura) return
  transicao?.progress(1)
  materialNova.map = textura
  materialNova.needsUpdate = true
  telaNova.visible = true
  transicao = gsap.fromTo(materialNova, { opacity: 0 }, {
    opacity: 1,
    duration: 0.45,
    onUpdate: invalidate,
    onComplete: () => {
      materialAtual.map = textura
      telaNova.visible = false
      invalidate()
    },
  })
}

watch(() => props.pose, p => posicionar(p, 0.9))
watch(() => props.indice, trocarTela)

onMounted(async () => {
  posicionar(props.pose, 0)
  const inicial = props.indice
  materialAtual.map = await carregar(props.telas[inicial]!)
  if (desmontado) return
  materialAtual.needsUpdate = true
  invalidate()
  if (props.indice !== inicial) trocarTela(props.indice)
  // Dois quadros: o primeiro envia a textura à GPU, o segundo garante o desenho.
  requestAnimationFrame(() => requestAnimationFrame(() => emit('pronto')))
  for (const tela of props.telas) carregar(tela)
})

onBeforeUnmount(() => {
  desmontado = true
  transicao?.kill()
  if (grupo.value) gsap.killTweensOf([grupo.value.rotation, grupo.value.position, grupo.value.scale])
  for (const promessa of texturas.values()) promessa.then(t => t.dispose(), () => {})
})
</script>

<template>
  <TresPerspectiveCamera :args="[28, 1, 0.1, 20]" :position="[0, 0, 4.75]" />
  <TresAmbientLight :intensity="1.6" />
  <TresDirectionalLight :position="[-3, 3, 4]" :intensity="2.6" />
  <TresDirectionalLight :position="[4, 1, -1]" :intensity="5" />
  <TresGroup ref="grupo">
    <primitive :object="sombra" />
    <TresMesh :geometry="corpo">
      <TresMeshStandardMaterial color="#1b1c1f" :metalness="0.35" :roughness="0.42" />
    </TresMesh>
    <TresMesh v-for="b in [{ y: 0.52, a: 0.26 }, { y: 0.22, a: 0.14 }]" :key="b.y" :position="[0.503, b.y, 0.035]">
      <TresBoxGeometry :args="[0.014, b.a, 0.028]" />
      <TresMeshStandardMaterial color="#2c2e33" :metalness="0.4" :roughness="0.4" />
    </TresMesh>
    <primitive :object="telaAtual" />
    <primitive :object="telaNova" />
  </TresGroup>
</template>
