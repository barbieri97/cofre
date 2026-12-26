<template>
  <div class="estado-vazio">
    <ion-icon :icon="icone" class="ev-icone" aria-hidden="true" />
    <h2 class="ev-titulo">{{ titulo }}</h2>
    <p class="ev-texto">{{ texto }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';

defineProps<{ icone: string; titulo: string; texto: string }>();
</script>

<style scoped>
.estado-vazio {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.ev-icone { font-size: var(--cofre-icon-lg); color: var(--cofre-text-muted); margin-bottom: 16px; }
.ev-titulo { margin: 0 0 8px; font-size: var(--cofre-fs-lg); font-weight: 600; }
.ev-texto {
  margin: 0 0 20px;
  max-width: 32ch;
  font-size: var(--cofre-fs-md);
  line-height: 1.5;
  color: var(--cofre-text-muted);
}
</style>
