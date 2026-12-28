<script setup lang="ts">
import { RECURSOS } from '~/data/conteudo'

const pode3d = usePode3d()
const largo = ref(false)
const perto = ref(false)
const pronta = ref(false)
const falhou = ref(false)
const indice = ref(0)
const secao = useTemplateRef('secao')
const itens = useTemplateRef('itens')

const telas = RECURSOS.map(r => r.tela)
const ativa = computed(() => pode3d.value && largo.value && perto.value && !falhou.value)
const pose = computed(() => RECURSOS[indice.value]!.pose)
watch(ativa, (sim) => {
  if (!sim) pronta.value = false
})

let consulta: MediaQueryList | undefined
let observador: IntersectionObserver | undefined
let limpar = () => {}
let desmontado = false
const aoMudarLargura = () => {
  largo.value = consulta?.matches ?? false
}

async function iniciarRolagem() {
  pronta.value = true
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  if (desmontado) return
  gsap.registerPlugin(ScrollTrigger)
  limpar()
  const gatilhos = (itens.value ?? []).map((item, i) => ScrollTrigger.create({
    trigger: item,
    start: 'top center',
    end: 'bottom center',
    onToggle: (g) => {
      if (g.isActive) indice.value = i
    },
  }))
  limpar = () => gatilhos.forEach(g => g.kill())
}

onMounted(() => {
  consulta = window.matchMedia('(min-width: 1024px)')
  consulta.addEventListener('change', aoMudarLargura)
  aoMudarLargura()
  observador = new IntersectionObserver(([entrada]) => {
    if (!entrada?.isIntersecting) return
    perto.value = true
    observador?.disconnect()
  }, { rootMargin: '800px 0px' })
  if (secao.value) observador.observe(secao.value)
})
onBeforeUnmount(() => {
  desmontado = true
  consulta?.removeEventListener('change', aoMudarLargura)
  observador?.disconnect()
  limpar()
})
</script>

<template>
  <section id="funcionalidades" ref="secao" class="recursos" :class="{ 'com-3d': pronta }" aria-labelledby="t-recursos">
    <h2 id="t-recursos" class="so-leitor">Funcionalidades</h2>
    <div v-if="ativa" class="coluna">
      <div class="palco">
        <LazyCenaCelular :telas :indice :pose @pronto="iniciarRolagem" @falhou="falhou = true" />
      </div>
    </div>
    <ul>
      <li v-for="r in RECURSOS" :id="r.id" :key="r.id" ref="itens">
        <div class="figura">
          <img
            :src="`/telas/${r.tela}-390.webp`"
            :srcset="`/telas/${r.tela}-390.webp 390w, /telas/${r.tela}-780.webp 780w`"
            sizes="(min-width: 1024px) 350px, 290px"
            width="390"
            height="844"
            loading="lazy"
            :alt="r.alt"
          >
        </div>
        <div class="texto">
          <h3>{{ r.titulo }}</h3>
          <p>{{ r.texto }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
ul { margin: 0; padding: 0; list-style: none; }
li { display: flex; flex-direction: column-reverse; }
.texto { padding: 56px var(--margem) 32px; }
h3 { margin: 0; font-size: clamp(2rem, 1.5rem + 2vw, 3rem); line-height: 1.1; letter-spacing: -0.02em; }
p { max-width: 24em; margin: 16px 0 0; font-size: 1.25rem; color: var(--texto-2); }
.figura { display: grid; place-items: center; padding: 48px 0; background: var(--azul); }
img {
  width: min(290px, 76vw);
  height: auto;
  border: 9px solid var(--texto);
  border-radius: 28px;
}

@media (min-width: 1024px) {
  .recursos { position: relative; }
  /* A coluna limita o trecho fixo ao tamanho da seção. */
  .coluna { position: absolute; inset: 0 50% 0 0; z-index: 1; pointer-events: none; }
  .palco { position: sticky; top: 0; height: 100svh; overflow: clip; }
  li { display: grid; grid-template-columns: 1fr 1fr; min-height: max(640px, 100svh); }
  .figura { padding: 0; }
  .texto { align-self: center; padding: 0 var(--margem) 0 clamp(48px, 7vw, 112px); }
  img { width: auto; height: min(84svh, 780px); }
  /* O canvas cobre a coluna; as imagens seguem no fluxo para não mudar o layout. */
  .com-3d img { opacity: 0; }
}
</style>
