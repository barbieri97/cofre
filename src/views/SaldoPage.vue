<template>
  <ion-page>
    <CabecalhoAno titulo="Saldo" />
    <ion-content>
      <div class="pagina">
        <SemAno v-if="!saldo" />
        <template v-else>
          <GraficoCanvas titulo="Saldo do mês" tipo="colunas" :rotulos="MESES_ABREV" :series="doMes" />
          <GraficoCanvas titulo="Saldo acumulado" tipo="linha" :rotulos="MESES_ABREV" :series="acumulado" />

          <section class="secao">
            <h2 class="secao-titulo">Mês a mês</h2>
            <p class="nota">Receitas menos despesas, em R$.</p>
            <table class="tabela">
              <thead>
                <tr>
                  <th scope="col">Mês</th>
                  <th scope="col">Previsto</th>
                  <th scope="col">Realizado</th>
                  <th scope="col">Acumulado previsto</th>
                  <th scope="col">Acumulado realizado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(m, i) in saldo.meses" :key="i">
                  <th scope="row">{{ MESES_ABREV[i] }}</th>
                  <td>{{ formatInteiro(m.previsto) }}</td>
                  <td :class="{ ruim: (m.realizado ?? 0) < 0 }">{{ texto(m.realizado) }}</td>
                  <td>{{ formatInteiro(m.previstoAcumulado) }}</td>
                  <td :class="{ ruim: (m.realizadoAcumulado ?? 0) < 0 }">{{ texto(m.realizadoAcumulado) }}</td>
                </tr>
                <tr class="total">
                  <th scope="row">Ano</th>
                  <td>{{ formatInteiro(saldo.previsto) }}</td>
                  <td :class="{ ruim: saldo.realizado < 0 }">{{ formatInteiro(saldo.realizado) }}</td>
                  <td /><td />
                </tr>
              </tbody>
            </table>
          </section>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonContent, IonPage } from '@ionic/vue';
import CabecalhoAno from '../components/CabecalhoAno.vue';
import GraficoCanvas, { type SerieGrafico } from '../components/GraficoCanvas.vue';
import SemAno from '../components/SemAno.vue';
import { useOrcamento } from '../composables/useOrcamento';
import { calcularSaldo } from '../domain/saldo';
import { MESES_ABREV, formatInteiro } from '../types';

const { resumo } = useOrcamento();
const saldo = computed(() => (resumo.value ? calcularSaldo(resumo.value) : null));
const texto = (v: number | null) => (v === null ? '–' : formatInteiro(v));

const doMes = computed<SerieGrafico[]>(() => [
  { nome: 'Previsto', papel: 'referencia', valores: saldo.value!.meses.map((m) => m.previsto) },
  { nome: 'Realizado', papel: 'atual', valores: saldo.value!.meses.map((m) => m.realizado) },
]);
const acumulado = computed<SerieGrafico[]>(() => [
  { nome: 'Previsto', papel: 'referencia', valores: saldo.value!.meses.map((m) => m.previstoAcumulado) },
  { nome: 'Realizado', papel: 'atual', valores: saldo.value!.meses.map((m) => m.realizadoAcumulado) },
]);
</script>
