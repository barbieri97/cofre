<template>
  <ion-page>
    <CabecalhoAno titulo="Orçamento" />
    <ion-content>
      <div class="pagina">
        <SemAno v-if="!resumo || !saldo" />
        <EstadoVazio
          v-else-if="!resumo.receitas.length && !resumo.despesas.length"
          :icone="listOutline"
          :titulo="`${resumo.ano} está sem categorias`"
          texto="Adicione suas receitas e despesas e o valor previsto para o ano."
        >
          <ion-button router-link="/tabs/orcamento/planejar">Planejar {{ resumo.ano }}</ion-button>
        </EstadoVazio>

        <template v-else>
          <div class="destaque">
            <div>
              <p class="nota">Saldo realizado em {{ resumo.ano }}</p>
              <p id="saldo-realizado" class="saldo" :class="{ ruim: saldo.realizado < 0 }">{{ formatCurrency(saldo.realizado) }}</p>
              <p class="nota">Previsto para o ano: {{ formatCurrency(saldo.previsto) }}</p>
            </div>
          </div>
          <ion-button id="btn-planejar" fill="outline" size="small" router-link="/tabs/orcamento/planejar">
            Planejar {{ resumo.ano }}
          </ion-button>

          <section v-for="g in grupos" :key="g.nome" class="secao">
            <div class="cabeca">
              <h2 class="secao-titulo">{{ g.nome }}</h2>
              <span class="cabeca-valor">{{ formatCurrencyInteira(g.total.realizado) }}</span>
            </div>
            <p class="nota cabeca-nota">
              <span v-if="g.total.fracao !== null">
                {{ formatPercent(g.total.fracao) }} de {{ formatCurrencyInteira(g.total.previsto) }}
                ({{ formatCurrencyInteira(g.total.previstoMes) }}/mês)
              </span>
              <span v-else>Nada previsto</span>
              <RotuloStatus :status="g.total.status" />
            </p>
            <ul class="lista">
              <li v-for="l in g.linhas" :key="l.categoria.id"><LinhaCategoria :linha="l" /></li>
            </ul>
            <p v-if="!g.linhas.length" class="nota">Nenhuma categoria.</p>
          </section>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonButton, IonContent, IonPage } from '@ionic/vue';
import { listOutline } from 'ionicons/icons';
import CabecalhoAno from '../components/CabecalhoAno.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import LinhaCategoria from '../components/LinhaCategoria.vue';
import RotuloStatus from '../components/RotuloStatus.vue';
import SemAno from '../components/SemAno.vue';
import { useOrcamento } from '../composables/useOrcamento';
import { calcularSaldo } from '../domain/saldo';
import { formatCurrency, formatCurrencyInteira, formatPercent } from '../types';

const { resumo } = useOrcamento();
const saldo = computed(() => (resumo.value ? calcularSaldo(resumo.value) : null));
const grupos = computed(() => (resumo.value ? [
  { nome: 'Receitas', linhas: resumo.value.receitas, total: resumo.value.totalReceitas },
  { nome: 'Despesas', linhas: resumo.value.despesas, total: resumo.value.totalDespesas },
] : []));
</script>

<style scoped>
.destaque { padding: 12px 0; }
.saldo {
  margin: 4px 0;
  font-size: var(--cofre-fs-xl);
  font-weight: 600;
  letter-spacing: -0.02em;
}
#btn-planejar { margin-left: 0; }
.cabeca { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.cabeca .secao-titulo { margin: 0; }
.cabeca-valor { font-size: var(--cofre-fs-lg); font-weight: 600; white-space: nowrap; }
.cabeca-nota {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 0 10px;
  border-bottom: 1px solid var(--cofre-border);
}
</style>
