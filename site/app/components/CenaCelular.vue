<script setup lang="ts">
// Canvas com o celular. É carregado sob demanda (LazyCenaCelular) e só no navegador.
import { TresCanvas } from '@tresjs/core'
import type { Pose } from '~/data/conteudo'

defineProps<{ telas: string[], indice: number, pose: Pose }>()
const emit = defineEmits<{ pronto: [], falhou: [] }>()

const raiz = useTemplateRef('raiz')
const aoPerder = () => emit('falhou')

onErrorCaptured((erro) => {
  console.warn('Cena 3D indisponível:', erro)
  emit('falhou')
  return false
})
onMounted(() => raiz.value?.addEventListener('webglcontextlost', aoPerder, true))
onBeforeUnmount(() => raiz.value?.removeEventListener('webglcontextlost', aoPerder, true))
</script>

<template>
  <div ref="raiz" class="cena" aria-hidden="true">
    <TresCanvas render-mode="on-demand" :clear-alpha="0" :dpr="[1, 2]" @error="emit('falhou')">
      <CelularModelo :telas :indice :pose @pronto="emit('pronto')" />
    </TresCanvas>
  </div>
</template>

<style scoped>
.cena { position: absolute; inset: 0; pointer-events: none; }
</style>
