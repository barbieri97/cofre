<template>
  <router-link class="linha" :to="`/tabs/orcamento/categoria/${linha.categoria.id}`">
    <span class="topo">
      <span class="nome">{{ linha.categoria.nome }}</span>
      <span class="valor">{{ formatCurrencyInteira(linha.realizado) }}</span>
    </span>
    <BarraProgresso :fracao="linha.fracao" :status="linha.status" />
    <span class="base">
      <span>
        <template v-if="linha.fracao !== null">{{ formatPercent(linha.fracao) }} de {{ formatCurrencyInteira(linha.previsto) }}</template>
        <template v-else>{{ receita ? 'Sem previsto' : 'Sem limite' }}</template>
        <template v-if="linha.status !== 'vazio' && linha.status !== 'sem-limite'"> · <RotuloStatus :status="linha.status" /></template>
      </span>
      <span v-if="linha.fracao !== null">{{ textoRestante }}</span>
    </span>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import BarraProgresso from './BarraProgresso.vue';
import RotuloStatus from './RotuloStatus.vue';
import type { LinhaResumo } from '../domain/orcamento';
import { formatCurrencyInteira, formatPercent } from '../types';

const props = defineProps<{ linha: LinhaResumo }>();
const receita = computed(() => props.linha.categoria.tipo === 'receita');

const textoRestante = computed(() => {
  const { restante } = props.linha;
  const valor = formatCurrencyInteira(Math.abs(restante));
  if (receita.value) return restante > 0 ? `faltam ${valor}` : `${valor} acima`;
  return restante >= 0 ? `restam ${valor}` : `${valor} acima`;
});
</script>

<style scoped>
.linha {
  display: grid;
  gap: 8px;
  padding: 14px 0;
  color: inherit;
  text-decoration: none;
}
.topo, .base { display: flex; justify-content: space-between; gap: 12px; }
.topo { font-size: var(--cofre-fs-md); }
.nome { overflow-wrap: anywhere; }
.valor { font-weight: 600; white-space: nowrap; }
.base { font-size: var(--cofre-fs-xs); color: var(--cofre-text-muted); }
</style>
