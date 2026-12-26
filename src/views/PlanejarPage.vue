<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/orcamento" text="" /></ion-buttons>
        <ion-title>Planejar {{ resumo?.ano }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div v-if="resumo" class="pagina">
        <p class="nota">Valor reservado para o ano inteiro em cada categoria. Arraste pela alça para reordenar.</p>

        <section v-for="g in grupos" :key="g.tipo" class="secao">
          <h2 class="secao-titulo">{{ g.nome }}</h2>
          <ion-reorder-group :disabled="false" @ion-item-reorder="reordenar(g.tipo, $event)">
            <div v-for="l in g.linhas" :key="l.categoria.id" class="item">
              <ion-reorder class="alca" />
              <button
                type="button"
                class="nome"
                :aria-label="`Opções de ${l.categoria.nome}`"
                @click="abrirOpcoes(l.categoria)"
              >
                <span>{{ l.categoria.nome }}</span>
                <span class="por-mes">{{ formatCurrencyInteira(l.previstoMes) }}/mês</span>
              </button>
              <ion-icon class="mais" :icon="ellipsisVertical" aria-hidden="true" @click="abrirOpcoes(l.categoria)" />
              <CampoValor
                :model-value="l.previsto"
                :rotulo="`Valor anual de ${l.categoria.nome}`"
                @update:model-value="definirPrevisto(resumo.ano, l.categoria.id, $event ?? 0)"
              />
            </div>
          </ion-reorder-group>
          <ion-button :id="`btn-adicionar-${g.tipo}`" class="adicionar" fill="clear" size="small" @click="pedirNome(g.tipo)">
            <ion-icon slot="start" :icon="add" aria-hidden="true" />{{ g.adicionar }}
          </ion-button>
          <div class="total">
            <span>Total <span class="por-mes">{{ formatCurrencyInteira(g.total.previstoMes) }}/mês</span></span>
            <span>{{ formatCurrency(g.total.previsto) }}</span>
          </div>
        </section>

        <div class="total saldo">
          <span>Saldo previsto</span>
          <span id="saldo-previsto" :class="{ ruim: saldoPrevisto < 0 }">{{ formatCurrency(saldoPrevisto) }}</span>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonReorder,
  IonReorderGroup, IonTitle, IonToolbar, actionSheetController, alertController,
} from '@ionic/vue';
import { add, ellipsisVertical } from 'ionicons/icons';
import CampoValor from '../components/CampoValor.vue';
import { useOrcamento } from '../composables/useOrcamento';
import { validarNome } from '../domain/planejamento';
import { formatCurrency, formatCurrencyInteira, type Categoria, type TipoCategoria } from '../types';

const {
  dados, ano, resumo, definirPrevisto, adicionarCategoria, renomearCategoria,
  removerCategoria, reordenarCategoria,
} = useOrcamento();

const grupos = computed(() => (resumo.value ? [
  {
    tipo: 'receita' as const, nome: 'Receitas', adicionar: 'Adicionar receita',
    linhas: resumo.value.receitas, total: resumo.value.totalReceitas,
  },
  {
    tipo: 'despesa' as const, nome: 'Despesas', adicionar: 'Adicionar despesa',
    linhas: resumo.value.despesas, total: resumo.value.totalDespesas,
  },
] : []));
const saldoPrevisto = computed(() => (
  resumo.value ? resumo.value.totalReceitas.previsto - resumo.value.totalDespesas.previsto : 0
));

function reordenar(tipo: TipoCategoria, e: CustomEvent) {
  // complete(false): devolve o DOM à ordem original e deixa o Vue aplicar a nova.
  e.detail.complete(false);
  if (resumo.value) reordenarCategoria(resumo.value.ano, tipo, e.detail.from, e.detail.to);
}

/** Alerta com um campo de nome; continua aberto enquanto `confirmar` devolver um erro. */
async function perguntarNome(titulo: string, botao: string, valor: string, confirmar: (nome: string) => string | null) {
  const alerta = await alertController.create({
    header: titulo,
    inputs: [{ name: 'nome', type: 'text', value: valor, placeholder: 'Nome', attributes: { maxlength: 40 } }],
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: botao,
        handler: ({ nome }: { nome: string }) => {
          const erro = confirmar(nome);
          if (erro) alerta.message = erro;
          return erro === null;
        },
      },
    ],
  });
  await alerta.present();
  alerta.querySelector('input')?.focus();
}

function pedirNome(tipo: TipoCategoria) {
  const alvo = resumo.value!.ano;
  perguntarNome(tipo === 'receita' ? 'Nova receita' : 'Nova despesa', 'Adicionar', '', (nome) => {
    try {
      adicionarCategoria(alvo, nome, tipo);
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  });
}

async function abrirOpcoes(c: Categoria) {
  const folha = await actionSheetController.create({
    header: c.nome,
    buttons: [
      { text: 'Renomear', handler: () => { renomear(c); } },
      { text: `Remover de ${resumo.value!.ano}`, role: 'destructive', handler: () => { remover(c); } },
      { text: 'Cancelar', role: 'cancel' },
    ],
  });
  await folha.present();
}

function renomear(c: Categoria) {
  perguntarNome('Renomear em todos os anos', 'Salvar', c.nome, (nome) => {
    const erro = validarNome(dados.value, nome, c.tipo, c.id);
    if (!erro) renomearCategoria(c.id, nome);
    return erro;
  });
}

async function remover(c: Categoria) {
  const alvo = ano.value!;
  const linha = alvo.linhas.find((l) => l.categoriaId === c.id);
  if (!linha?.realizado.some((v) => v !== null)) {
    removerCategoria(alvo.ano, c.id);
    return;
  }
  const alerta = await alertController.create({
    header: `Remover ${c.nome} de ${alvo.ano}?`,
    message: `Os lançamentos desta categoria em ${alvo.ano} serão apagados. Os outros anos não mudam.`,
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      { text: 'Remover', role: 'destructive', handler: () => { removerCategoria(alvo.ano, c.id); } },
    ],
  });
  await alerta.present();
}
</script>

<style scoped>
.item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 64px;
  border-bottom: 1px solid var(--cofre-border);
  background: var(--cofre-bg);
}
.alca { flex-shrink: 0; }
.nome {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  display: grid;
  gap: 2px;
  align-content: center;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--cofre-fs-md);
  text-align: left;
  overflow-wrap: anywhere;
}
.por-mes { font-size: var(--cofre-fs-xs); font-weight: 400; color: var(--cofre-text-muted); }
.mais { flex-shrink: 0; color: var(--cofre-text-muted); }
.adicionar { margin: 8px 0 0 -8px; }
.total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 12px 0;
  font-size: var(--cofre-fs-md);
  font-weight: 600;
}
.saldo { margin-top: 20px; border-top: 1px solid var(--cofre-border); font-size: var(--cofre-fs-lg); }
</style>
