<template>
  <ion-page>
    <CabecalhoAno titulo="Comparar" />
    <ion-content>
      <div class="pagina">
        <SemAno v-if="anoSelecionado === null" />
        <template v-else>
          <p class="nota intro">{{ anoSelecionado }} em relação a</p>
          <ion-segment mode="ios" v-model="escolhido">
            <ion-segment-button
              v-for="p in PERIODOS"
              :id="`seg-periodo-${p}`"
              :key="p"
              :value="p"
              :disabled="faltantes[p].length > 0"
            >{{ p === 1 ? 'Último ano' : `${p} anos` }}</ion-segment-button>
          </ion-segment>
          <p v-if="avisoPeriodos" class="nota aviso-periodos">{{ avisoPeriodos }}</p>

          <EstadoVazio
            v-if="!comparativo"
            :icone="gitCompareOutline"
            titulo="Ainda não há com o que comparar"
            :texto="`Crie ${anoSelecionado - 1} pelo menu do ano e lance os valores realizados, ou escolha outro ano.`"
          />
          <template v-else>
            <p v-if="comparativo.mesesAtual === 0" class="nota aviso-periodos">
              {{ anoSelecionado }} ainda não tem lançamentos, então não há variação a mostrar.
            </p>

            <section class="secao">
              <h2 class="secao-titulo">Resumo geral</h2>
              <ion-segment mode="ios" v-model="modo" class="modo">
                <ion-segment-button id="seg-media" value="media">Média/mês</ion-segment-button>
                <ion-segment-button id="seg-total" value="total">Total</ion-segment-button>
              </ion-segment>
              <p class="nota">
                Valores realizados, em R$. Média dos meses com lançamento:
                {{ comparativo.mesesBase }} em {{ rotuloBase }}, {{ comparativo.mesesAtual }} em {{ anoSelecionado }}.
              </p>
              <TabelaComparativo primeira-coluna="Item" :modo="modo" :rotulo-base="rotuloBase" :rotulo-atual="rotuloAtual" :itens="geral" />
              <GraficoCanvas titulo="Média mensal realizada (R$)" tipo="colunas" :rotulos="geral.map((i) => i.nome)" :series="medias(geral)" />
            </section>

            <section v-if="comparativo.porReceita.length" class="secao">
              <h2 class="secao-titulo">Receitas por grupo</h2>
              <TabelaComparativo primeira-coluna="Grupo" :modo="modo" :rotulo-base="rotuloBase" :rotulo-atual="rotuloAtual" :itens="receitas" />
            </section>

            <section v-if="comparativo.porDespesa.length" class="secao">
              <h2 class="secao-titulo">Despesas por grupo</h2>
              <TabelaComparativo primeira-coluna="Grupo" :modo="modo" :rotulo-base="rotuloBase" :rotulo-atual="rotuloAtual" :itens="despesas" />
              <GraficoCanvas
                titulo="Despesas: média mensal por grupo (R$)"
                tipo="barras"
                :rotulos="comparativo.porDespesa.map((i) => i.nome)"
                :series="medias(comparativo.porDespesa)"
              />
              <GraficoCanvas
                v-if="comparativo.mesesAtual"
                titulo="Variação das despesas por grupo (R$/mês)"
                tipo="barras"
                cor-por-sinal
                :rotulos="comparativo.porDespesa.map((i) => i.nome)"
                :series="[{ nome: 'Variação', papel: 'atual', valores: comparativo.porDespesa.map((i) => i.variacao) }]"
              />
            </section>
          </template>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { IonContent, IonPage, IonSegment, IonSegmentButton } from '@ionic/vue';
import { gitCompareOutline } from 'ionicons/icons';
import CabecalhoAno from '../components/CabecalhoAno.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import GraficoCanvas, { type SerieGrafico } from '../components/GraficoCanvas.vue';
import SemAno from '../components/SemAno.vue';
import TabelaComparativo, { type LinhaTabela } from '../components/TabelaComparativo.vue';
import { useOrcamento } from '../composables/useOrcamento';
import {
  PERIODOS, anosFaltantes, calcularComparativo, type ItemComparado, type Periodo,
} from '../domain/comparativo';

const { dados, anoSelecionado } = useOrcamento();
const preferido = ref<Periodo>(1);
const modo = ref<'media' | 'total'>('media');

const faltantes = computed(() => Object.fromEntries(
  PERIODOS.map((p) => [p, anosFaltantes(dados.value, anoSelecionado.value ?? 0, p)]),
) as Record<Periodo, number[]>);

/** Ao trocar para um ano sem o período preferido, usa o maior disponível abaixo dele. */
const escolhido = computed<Periodo>({
  get: () => [...PERIODOS].reverse()
    .find((p) => p <= preferido.value && !faltantes.value[p].length) ?? 1,
  set: (p) => { preferido.value = p; },
});

const comparativo = computed(() => (
  anoSelecionado.value === null
    ? null : calcularComparativo(dados.value, anoSelecionado.value, escolhido.value)
));

/** Explica o primeiro período indisponível: os maiores dependem dele. */
const avisoPeriodos = computed(() => {
  const p = PERIODOS.find((x) => faltantes.value[x].length);
  if (!p || p === 1) return '';
  const anos = faltantes.value[p];
  return `Para comparar com ${p} anos, falta lançar ${anos.length > 1
    ? `${anos.slice(0, -1).join(', ')} e ${anos[anos.length - 1]}` : anos[0]}.`;
});

const rotuloBase = computed(() => {
  const ate = (anoSelecionado.value ?? 0) - 1;
  return escolhido.value === 1 ? String(ate) : `${ate - escolhido.value + 1}–${ate}`;
});
const rotuloAtual = computed(() => String(anoSelecionado.value));

const linhas = (itens: ItemComparado[], subirEhBom: boolean, total = false): LinhaTabela[] => (
  itens.map((i) => ({ ...i, subirEhBom, total }))
);
const geral = computed(() => {
  const c = comparativo.value!;
  return [...linhas([c.receitas], true), ...linhas([c.despesas], false), ...linhas([c.saldo], true, true)];
});
const receitas = computed(() => linhas(comparativo.value!.porReceita, true));
const despesas = computed(() => [
  ...linhas(comparativo.value!.porDespesa, false),
  ...linhas([{ ...comparativo.value!.despesas, nome: 'Total' }], false, true),
]);

const medias = (itens: ItemComparado[]): SerieGrafico[] => [
  { nome: rotuloBase.value, papel: 'referencia', valores: itens.map((i) => i.mediaBase) },
  { nome: rotuloAtual.value, papel: 'atual', valores: itens.map((i) => i.mediaAtual) },
];
</script>

<style scoped>
.intro { margin: 8px 0; }
.aviso-periodos { margin-top: 10px; }
.modo { margin: 4px 0 12px; }
</style>
