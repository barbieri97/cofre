<template>
  <div class="trilho" aria-hidden="true">
    <div class="preenchido" :class="tom" :style="{ width: `${Math.min(1, fracao ?? 0) * 100}%` }" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Status } from '../domain/orcamento';

const props = defineProps<{ fracao: number | null; status: Status }>();

const tom = computed(() => {
  if (props.status === 'estourou') return 'tom-ruim';
  if (props.status === 'atencao' || props.status === 'limite') return 'tom-aviso';
  return props.status === 'meta' ? 'tom-bom' : '';
});
</script>

<style scoped>
.trilho {
  height: 4px;
  border-radius: var(--cofre-radius-full);
  background: var(--cofre-fill);
  overflow: hidden;
}
.preenchido {
  height: 100%;
  border-radius: var(--cofre-radius-full);
  background: var(--cofre-accent);
}
.tom-bom { background: var(--cofre-good); }
.tom-aviso { background: var(--cofre-warn); }
.tom-ruim { background: var(--cofre-bad); }
</style>
