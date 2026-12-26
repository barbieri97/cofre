<template>
  <ion-page>
    <CabecalhoAno titulo="Lançar" />
    <ion-content>
      <div class="pagina">
        <SemAno v-if="!resumo || !saldo" />
        <template v-else>
          <div class="navegador">
            <ion-button id="btn-mes-anterior" fill="clear" :disabled="mesSelecionado === 0" aria-label="Mês anterior" @click="mesSelecionado -= 1">
              <ion-icon slot="icon-only" :icon="chevronBack" aria-hidden="true" />
            </ion-button>
            <h2 id="mes-atual">{{ MESES[mesSelecionado] }} de {{ resumo.ano }}</h2>
            <ion-button id="btn-mes-seguinte" fill="clear" :disabled="mesSelecionado === 11" aria-label="Próximo mês" @click="mesSelecionado += 1">
              <ion-icon slot="icon-only" :icon="chevronForward" aria-hidden="true" />
            </ion-button>
          </div>

          <!-- A chave refaz os campos ao trocar de mês ou ano -->
          <section v-for="g in grupos" :key="`${g.nome}-${resumo.ano}-${mesSelecionado}`" class="secao">
            <div class="cabeca">
              <h2 class="secao-titulo">{{ g.nome }}</h2>
              <span>{{ formatCurrency(g.total.meses[mesSelecionado] ?? 0) }}</span>
            </div>
            <ul class="lista">
              <li v-for="l in g.linhas" :key="l.categoria.id" class="linha-campo">
                <span class="nome">{{ l.categoria.nome }}</span>
                <CampoValor
                  :model-value="l.meses[mesSelecionado]"
                  :rotulo="l.categoria.nome"
                  @update:model-value="definirRealizado(resumo.ano, l.categoria.id, mesSelecionado, $event)"
                />
              </li>
            </ul>
            <p v-if="!g.linhas.length" class="nota">
              Nenhuma categoria. <router-link to="/tabs/orcamento/planejar">Adicionar em Planejar</router-link>
            </p>
          </section>

          <div class="cabeca saldo">
            <span>Saldo do mês</span>
            <span :class="{ ruim: (saldoMes ?? 0) < 0 }">{{ saldoMes === null ? '–' : formatCurrency(saldoMes) }}</span>
          </div>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonButton, IonContent, IonIcon, IonPage } from '@ionic/vue';
import { chevronBack, chevronForward } from 'ionicons/icons';
import CabecalhoAno from '../components/CabecalhoAno.vue';
import CampoValor from '../components/CampoValor.vue';
import SemAno from '../components/SemAno.vue';
import { useOrcamento } from '../composables/useOrcamento';
import { calcularSaldo } from '../domain/saldo';
import { MESES, formatCurrency } from '../types';

const { resumo, mesSelecionado, definirRealizado } = useOrcamento();
const saldo = computed(() => (resumo.value ? calcularSaldo(resumo.value) : null));
const saldoMes = computed(() => saldo.value?.meses[mesSelecionado.value].realizado ?? null);
const grupos = computed(() => (resumo.value ? [
  { nome: 'Receitas', linhas: resumo.value.receitas, total: resumo.value.totalReceitas },
  { nome: 'Despesas', linhas: resumo.value.despesas, total: resumo.value.totalDespesas },
] : []));
</script>

<style scoped>
.navegador { display: flex; align-items: center; justify-content: space-between; }
.navegador h2 { margin: 0; font-size: var(--cofre-fs-lg); font-weight: 600; }
.navegador + .secao { margin-top: 12px; }
.cabeca { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-weight: 600; }
.nome { overflow-wrap: anywhere; }
.saldo { margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--cofre-border); font-size: var(--cofre-fs-lg); }
a { color: var(--cofre-accent); }
</style>
