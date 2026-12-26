<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/orcamento" text="" /></ion-buttons>
        <ion-title>{{ linha?.categoria.nome ?? 'Categoria' }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div v-if="linha && resumo" class="pagina">
        <p class="nota">Realizado em {{ resumo.ano }}</p>
        <p class="valor">{{ formatCurrency(linha.realizado) }}</p>
        <BarraProgresso :fracao="linha.fracao" :status="linha.status" />
        <p class="nota situacao">
          <span v-if="linha.fracao !== null">{{ formatPercent(linha.fracao) }} do {{ receita ? 'previsto' : 'limite' }}</span>
          <RotuloStatus :status="linha.status" />
        </p>

        <section class="secao">
          <div class="linha-campo">
            <span>{{ receita ? 'Previsto' : 'Limite' }} {{ resumo.ano }}</span>
            <CampoValor
              id="input-previsto"
              :model-value="linha.previsto"
              :rotulo="`${receita ? 'Previsto' : 'Limite'} de ${resumo.ano}`"
              @update:model-value="definirPrevisto(resumo.ano, linha.categoria.id, $event ?? 0)"
            />
          </div>
          <div class="linha-campo">
            <span>{{ receita ? 'Previsto' : 'Limite' }} por mês</span>
            <span>{{ formatCurrency(linha.previstoMes) }}</span>
          </div>
          <div class="linha-campo">
            <span>{{ receita ? 'A realizar' : 'Restante' }}</span>
            <span :class="{ ruim: !receita && linha.restante < 0 }">{{ formatCurrency(linha.restante) }}</span>
          </div>
        </section>

        <section class="secao">
          <h2 class="secao-titulo">Realizado por mês</h2>
          <ul class="lista">
            <li v-for="(mes, m) in MESES" :key="m" class="linha-campo">
              <span>{{ mes }}</span>
              <CampoValor
                :id="`input-mes-${m + 1}`"
                :model-value="linha.meses[m]"
                :rotulo="mes"
                @update:model-value="definirRealizado(resumo.ano, linha.categoria.id, m, $event)"
              />
            </li>
          </ul>
        </section>
      </div>
      <div v-else class="pagina"><p class="nota">Esta categoria não está no ano selecionado.</p></div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
} from '@ionic/vue';
import { useRoute } from 'vue-router';
import BarraProgresso from '../components/BarraProgresso.vue';
import CampoValor from '../components/CampoValor.vue';
import RotuloStatus from '../components/RotuloStatus.vue';
import { useOrcamento } from '../composables/useOrcamento';
import { MESES, formatCurrency, formatPercent } from '../types';

const { resumo, definirPrevisto, definirRealizado } = useOrcamento();
// Lido uma vez: o Ionic mantém a página montada quando a rota já é outra.
const id = String(useRoute().params.id);

const linha = computed(() => (
  [...(resumo.value?.receitas ?? []), ...(resumo.value?.despesas ?? [])]
    .find((l) => l.categoria.id === id)
));
const receita = computed(() => linha.value?.categoria.tipo === 'receita');
</script>

<style scoped>
.valor {
  margin: 4px 0 16px;
  font-size: var(--cofre-fs-xl);
  font-weight: 600;
  letter-spacing: -0.02em;
}
.situacao { display: flex; justify-content: space-between; margin-top: 8px; }
</style>
