<template>
  <table class="tabela">
    <thead>
      <tr>
        <th scope="col">{{ primeiraColuna }}</th>
        <th scope="col">{{ rotuloBase }}</th>
        <th scope="col">{{ rotuloAtual }}</th>
        <th v-if="modo === 'media'" scope="col">Variação</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(i, n) in itens" :key="n" :class="{ total: i.total }">
        <th scope="row">{{ i.nome }}</th>
        <template v-if="modo === 'media'">
          <td>{{ formatInteiro(i.mediaBase) }}</td>
          <td>{{ formatInteiro(i.mediaAtual) }}</td>
          <td :class="tom(i)">
            <template v-if="i.variacao === null">–</template>
            <template v-else>
              {{ formatVariacao(i.variacao) }}
              <span class="pct">{{ i.variacaoPct === null ? '–' : formatPercent(i.variacaoPct, true) }}</span>
            </template>
          </td>
        </template>
        <template v-else>
          <td>{{ formatInteiro(i.totalBase) }}</td>
          <td>{{ formatInteiro(i.totalAtual) }}</td>
        </template>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import type { ItemComparado } from '../domain/comparativo';
import { formatInteiro, formatPercent, formatVariacao } from '../types';

export interface LinhaTabela extends ItemComparado {
  /** Se subir é bom (receita, saldo) ou ruim (despesa) */
  subirEhBom: boolean;
  total?: boolean;
}

defineProps<{
  primeiraColuna: string;
  rotuloBase: string;
  rotuloAtual: string;
  modo: 'media' | 'total';
  itens: LinhaTabela[];
}>();

function tom(i: LinhaTabela): string {
  // Menos de R$ 0,50 aparece como zero, então também não ganha cor.
  if (i.variacao === null || Math.abs(i.variacao) < 50) return '';
  return (i.variacao > 0) === i.subirEhBom ? 'bom' : 'ruim';
}
</script>

<style scoped>
.pct { display: block; font-size: var(--cofre-fs-xs); }
</style>
