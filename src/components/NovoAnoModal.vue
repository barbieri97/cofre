<template>
  <ion-modal :is-open="novoAnoAberto" @will-present="reiniciar" @did-dismiss="novoAnoAberto = false">
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button @click="novoAnoAberto = false">Cancelar</ion-button>
        </ion-buttons>
        <ion-title>Novo ano</ion-title>
        <ion-buttons slot="end">
          <ion-button id="btn-confirmar-ano" color="primary" strong :disabled="!valido" @click="criar">Criar</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="pagina">
        <label class="linha-campo">
          <span>Ano</span>
          <input id="input-ano" v-model="anoTexto" class="campo" type="text" inputmode="numeric" maxlength="4">
        </label>
        <p v-if="erroAno" class="erro-campo">{{ erroAno }}</p>

        <template v-if="anos.length">
          <section class="secao">
            <h2 class="secao-titulo">Começar com</h2>
            <ion-segment mode="ios" v-model="modo">
              <ion-segment-button id="seg-copiar" value="copiar">Copiar um ano</ion-segment-button>
              <ion-segment-button id="seg-branco" value="branco">Em branco</ion-segment-button>
            </ion-segment>
          </section>

          <template v-if="modo === 'copiar'">
            <label class="linha-campo">
              <span>Copiar de</span>
              <select id="select-origem" v-model.number="origem" class="campo">
                <option v-for="a in [...anos].reverse()" :key="a" :value="a">{{ a }}</option>
              </select>
            </label>

            <p class="rotulo">Valores que servem de base</p>
            <ion-segment mode="ios" v-model="base">
              <ion-segment-button id="seg-previsto" value="previsto">Previsto</ion-segment-button>
              <ion-segment-button id="seg-realizado" value="realizado">Realizado</ion-segment-button>
            </ion-segment>
            <p v-if="avisoIncompleto" class="nota aviso aviso-base">{{ avisoIncompleto }}</p>

            <section v-for="g in GRUPOS" :key="g.tipo" class="secao">
              <h2 class="secao-titulo">{{ g.nome }}</h2>
              <ion-segment mode="ios" v-model="ajustes[g.tipo].direcao">
                <ion-segment-button :id="`seg-${g.tipo}-manter`" value="0">Manter</ion-segment-button>
                <ion-segment-button :id="`seg-${g.tipo}-aumentar`" value="1">Aumentar</ion-segment-button>
                <ion-segment-button :id="`seg-${g.tipo}-reduzir`" value="-1">Reduzir</ion-segment-button>
              </ion-segment>
              <label v-if="ajustes[g.tipo].direcao !== '0'" class="linha-campo">
                <span>{{ ajustes[g.tipo].direcao === '1' ? 'Aumentar em' : 'Reduzir em' }}</span>
                <span class="com-unidade">
                  <input
                    :id="`input-pct-${g.tipo}`"
                    v-model="ajustes[g.tipo].texto"
                    class="campo"
                    type="text"
                    inputmode="decimal"
                    placeholder="0"
                  > %
                </span>
              </label>
              <p v-if="percentual(g.tipo) === null" class="erro-campo">
                Informe um percentual entre 0 e {{ ajustes[g.tipo].direcao === '1' ? '1.000' : '100' }}.
              </p>
              <p v-if="previa" class="previa">
                <span class="neutro">{{ formatCurrency(previa.antes[g.tipo]) }} →</span>
                <strong>{{ formatCurrency(previa.depois[g.tipo]) }}</strong>
              </p>
            </section>
            <p v-if="previa" class="nota saldo-previsto">
              Saldo previsto: {{ formatCurrency(previa.depois.receita - previa.depois.despesa) }}.
              As categorias vêm junto; os lançamentos do novo ano começam vazios.
            </p>
          </template>
        </template>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  IonButton, IonButtons, IonContent, IonHeader, IonModal, IonSegment, IonSegmentButton,
  IonTitle, IonToolbar, useIonRouter,
} from '@ionic/vue';
import { useOrcamento } from '../composables/useOrcamento';
import { resumirAno } from '../domain/orcamento';
import {
  buscarAno, copiarAno, mesesPreenchidos, origemSugerida, validarNovoAno, type BaseCopia,
} from '../domain/planejamento';
import { formatCurrency, type TipoCategoria } from '../types';

const GRUPOS: { tipo: TipoCategoria; nome: string }[] = [
  { tipo: 'receita', nome: 'Receitas' },
  { tipo: 'despesa', nome: 'Despesas' },
];

const { dados, anos, novoAnoAberto, criarAno } = useOrcamento();
const router = useIonRouter();

const anoTexto = ref('');
const modo = ref<'copiar' | 'branco'>('copiar');
const origem = ref<number | null>(null);
const base = ref<BaseCopia>('previsto');
const ajustes = reactive<Record<TipoCategoria, { direcao: '0' | '1' | '-1'; texto: string }>>({
  receita: { direcao: '0', texto: '' },
  despesa: { direcao: '0', texto: '' },
});

function reiniciar() {
  const ultimo = anos.value[anos.value.length - 1];
  const sugerido = ultimo === undefined ? new Date().getFullYear() : ultimo + 1;
  anoTexto.value = String(sugerido);
  modo.value = anos.value.length ? 'copiar' : 'branco';
  origem.value = origemSugerida(dados.value, sugerido);
  base.value = 'previsto';
  for (const g of GRUPOS) ajustes[g.tipo] = { direcao: '0', texto: '' };
}

const ano = computed(() => (/^\d{4}$/.test(anoTexto.value.trim()) ? Number(anoTexto.value) : NaN));
const erroAno = computed(() => (
  anoTexto.value.trim().length < 4 ? null : validarNovoAno(dados.value, ano.value)
));

/** Percentual com sinal, ou null se o texto não serve. */
function percentual(tipo: TipoCategoria): number | null {
  const { direcao, texto } = ajustes[tipo];
  if (direcao === '0' || texto.trim() === '') return 0;
  const valor = Number(texto.trim().replace(',', '.'));
  const maximo = direcao === '1' ? 1000 : 100;
  return Number.isFinite(valor) && valor >= 0 && valor <= maximo ? valor * Number(direcao) : null;
}

const opcoes = computed(() => {
  const ajusteReceitas = percentual('receita');
  const ajusteDespesas = percentual('despesa');
  return ajusteReceitas === null || ajusteDespesas === null
    ? null : { base: base.value, ajusteReceitas, ajusteDespesas };
});

const anoOrigem = computed(() => (
  origem.value === null ? undefined : buscarAno(dados.value, origem.value)
));

const previa = computed(() => {
  if (!opcoes.value || !anoOrigem.value) return null;
  const totais = (o: typeof opcoes.value) => {
    const r = resumirAno(dados.value, copiarAno(dados.value, anoOrigem.value!, 0, o!));
    return { receita: r.totalReceitas.previsto, despesa: r.totalDespesas.previsto };
  };
  return {
    antes: totais({ ...opcoes.value, ajusteReceitas: 0, ajusteDespesas: 0 }),
    depois: totais(opcoes.value),
  };
});

const avisoIncompleto = computed(() => {
  if (base.value !== 'realizado' || !anoOrigem.value) return '';
  const n = mesesPreenchidos(anoOrigem.value);
  if (n === 12) return '';
  return n === 0
    ? `${origem.value} não tem lançamentos: os valores ficariam todos zerados.`
    : `${origem.value} só tem ${n} ${n === 1 ? 'mês lançado' : 'meses lançados'}: o total realizado não representa o ano inteiro.`;
});

const valido = computed(() => (
  validarNovoAno(dados.value, ano.value) === null
  && (modo.value === 'branco' || (opcoes.value !== null && anoOrigem.value !== undefined))
));

function criar() {
  if (!valido.value) return;
  const copia = modo.value === 'copiar' && opcoes.value && origem.value !== null
    ? { origem: origem.value, ...opcoes.value } : undefined;
  criarAno(ano.value, copia);
  novoAnoAberto.value = false;
  router.push('/tabs/orcamento/planejar');
}
</script>

<style scoped>
.campo {
  width: 112px;
  height: 44px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: var(--cofre-radius-sm);
  background: var(--cofre-fill);
  color: var(--cofre-text);
  font: inherit;
  text-align: right;
  outline: none;
}
.campo:focus { border-color: var(--cofre-accent); }
.rotulo { margin: 16px 0 8px; font-size: var(--cofre-fs-md); }
.aviso-base { margin-top: 10px; color: var(--cofre-warn); }
.com-unidade { display: flex; align-items: center; gap: 8px; }
.previa {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0 0;
  font-size: var(--cofre-fs-md);
}
.saldo-previsto { margin-top: 24px; }
</style>
