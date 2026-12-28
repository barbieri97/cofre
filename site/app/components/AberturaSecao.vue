<script setup lang="ts">
import { URL_APK, type Pose } from '~/data/conteudo'

const POSE_INICIAL: Pose = { rx: 0.05, ry: -0.42, rz: -0.035, y: 0, escala: 1 }

const pode3d = usePode3d()
const montar = ref(false)
const pronta = ref(false)
const falhou = ref(false)
const pose = ref<Pose>(POSE_INICIAL)
const palco = useTemplateRef('palco')

const ativa = computed(() => pode3d.value && montar.value && !falhou.value)
watch(ativa, (sim) => {
  if (!sim) pronta.value = false
})

const cancelar = new AbortController()
let progresso = 0
let ponteiro = 0

function atualizarPose() {
  // A rolagem vira a tela para a frente; o mouse acrescenta uma inclinação pequena.
  pose.value = {
    rx: 0.05 * (1 - progresso),
    ry: -0.42 + progresso * 0.6 + ponteiro * 0.1,
    rz: -0.035 * (1 - progresso),
    y: 0,
    escala: 1,
  }
}

async function iniciarRolagem() {
  pronta.value = true
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  if (cancelar.signal.aborted || !palco.value) return
  gsap.registerPlugin(ScrollTrigger)
  const gatilho = ScrollTrigger.create({
    trigger: palco.value,
    start: 'top 20%',
    end: 'bottom 20%',
    onUpdate: (g) => {
      progresso = g.progress
      atualizarPose()
    },
  })
  cancelar.signal.addEventListener('abort', () => gatilho.kill())
}

onMounted(() => {
  const { signal } = cancelar
  const iniciar = () => {
    montar.value = true
  }
  if (window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) {
    const agendar = () => ('requestIdleCallback' in window ? requestIdleCallback(iniciar, { timeout: 2000 }) : setTimeout(iniciar, 300))
    if (document.readyState === 'complete') agendar()
    else window.addEventListener('load', agendar, { once: true, signal })
    window.addEventListener('pointermove', (e) => {
      if (!pronta.value || window.scrollY > window.innerHeight) return
      ponteiro = e.clientX / window.innerWidth * 2 - 1
      atualizarPose()
    }, { passive: true, signal })
  }
  else {
    // Em telas menores o 3D só é baixado depois da primeira interação.
    for (const evento of ['scroll', 'pointerdown', 'keydown']) {
      window.addEventListener(evento, iniciar, { once: true, passive: true, signal })
    }
  }
})
onBeforeUnmount(() => cancelar.abort())
</script>

<template>
  <section class="abertura">
    <div class="texto">
      <h1>Orçamento anual por categoria, sem planilha</h1>
      <p class="intro">
        Defina o previsto do ano, lance o total de cada mês e acompanhe quanto resta em cada categoria.
      </p>
      <a class="botao" :href="URL_APK">Baixar APK</a>
      <p class="nota">Android 7.0 ou superior. Sem cadastro.</p>
    </div>
    <div class="lado">
      <div ref="palco" class="palco">
        <img
          class="estatica"
          :class="{ oculta: pronta }"
          src="/celular-560.webp"
          srcset="/celular-560.webp 560w, /celular-1120.webp 1120w"
          sizes="(min-width: 1024px) 660px, (min-width: 470px) 600px, 128vw"
          width="1120"
          height="1400"
          fetchpriority="high"
          alt="Celular com a tela Orçamento do Cofre: saldo do ano, receitas e despesas por categoria."
        >
        <LazyCenaCelular
          v-if="ativa"
          class="cena-abertura"
          :class="{ visivel: pronta }"
          :telas="['orcamento']"
          :indice="0"
          :pose
          @pronto="iniciarRolagem"
          @falhou="falhou = true"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.abertura { position: relative; }
.texto { padding: 40px var(--margem) 48px; }
h1 {
  margin: 0;
  max-width: 10em;
  text-wrap: balance;
  font-size: clamp(2.5rem, 1.6rem + 3vw, 4rem);
  line-height: 1.05;
  letter-spacing: -0.028em;
}
.intro { max-width: 32em; margin: 24px 0 32px; font-size: 1.25rem; color: var(--texto-2); }
.nota { margin: 16px 0 0; font-size: 0.9375rem; color: var(--texto-2); }
.lado { display: grid; justify-content: center; overflow: clip; background: var(--azul); }
.palco { position: relative; width: min(128vw, 600px); aspect-ratio: 4 / 5; }
.estatica { display: block; width: 100%; height: 100%; }
/* Continua acessível a leitores de tela enquanto o canvas a cobre. */
.estatica.oculta { opacity: 0; }
.cena-abertura { opacity: 0; }
.cena-abertura.visivel { opacity: 1; }

@media (min-width: 1024px) {
  .abertura { min-height: max(680px, 100svh); }
  .texto {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    width: 54%;
    min-height: inherit;
    padding-block: 96px 64px;
    padding-right: 80px;
  }
  .lado { position: absolute; inset: 0 0 0 58%; align-content: center; justify-content: start; padding-top: 64px; overflow: visible; }
  .palco { width: auto; height: min(100svh - 64px, 840px); translate: -36% 0; }
}
</style>
