// ============================================================
// Estado do app. Singleton em escopo de módulo: todas as telas veem os mesmos
// dados e o mesmo ano selecionado. Toda alteração é gravada na hora.
// ============================================================

import { computed, ref, shallowRef } from 'vue';
import type { Dados, TipoCategoria } from '../types';
import { resumirAno } from '../domain/orcamento';
import * as plano from '../domain/planejamento';
import { CHAVE, carregar, dadosVazios, salvar } from '../services/storageService';

const dados = shallowRef<Dados>(dadosVazios());
const anoSelecionado = ref<number | null>(null);
const mesSelecionado = ref(new Date().getMonth());
const novoAnoAberto = ref(false);
/** Falha de leitura ou gravação, exibida pelo App.vue */
const erro = ref('');

/** O ano corrente, se existir; senão, o mais recente. */
function anoInicial(d: Dados): number | null {
  const anos = d.anos.map((o) => o.ano);
  const corrente = new Date().getFullYear();
  return anos.includes(corrente) ? corrente : anos[anos.length - 1] ?? null;
}

function iniciar() {
  try {
    dados.value = carregar();
  } catch {
    // Guarda o conteúdo ilegível à parte: a próxima gravação sobrescreveria a chave.
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) localStorage.setItem(`${CHAVE}_ilegivel`, bruto);
    erro.value = 'Não foi possível ler os dados salvos. Restaure um backup em Ajustes.';
  }
  anoSelecionado.value = anoInicial(dados.value);
}
iniciar();

function aplicar(novos: Dados) {
  dados.value = novos;
  try {
    salvar(novos);
  } catch {
    erro.value = 'Não foi possível salvar. Exporte um backup em Ajustes antes de fechar o app.';
  }
}

const ano = computed(() => (
  anoSelecionado.value === null ? undefined : plano.buscarAno(dados.value, anoSelecionado.value)
));
const resumo = computed(() => (ano.value ? resumirAno(dados.value, ano.value) : null));
const anos = computed(() => dados.value.anos.map((o) => o.ano));

function criarAno(novo: number, copia?: { origem: number } & plano.OpcoesCopia) {
  const invalido = plano.validarNovoAno(dados.value, novo);
  if (invalido) throw new Error(invalido);
  const origem = copia && plano.buscarAno(dados.value, copia.origem);
  aplicar(plano.incluirAno(
    dados.value,
    copia && origem ? plano.copiarAno(dados.value, origem, novo, copia) : plano.anoEmBranco(novo),
  ));
  anoSelecionado.value = novo;
}

function excluirAno(alvo: number) {
  aplicar(plano.excluirAno(dados.value, alvo));
  if (anoSelecionado.value === alvo) anoSelecionado.value = anoInicial(dados.value);
}

function substituirDados(novos: Dados) {
  aplicar(novos);
  anoSelecionado.value = anoInicial(novos);
}

export function useOrcamento() {
  return {
    dados, ano, anos, resumo, anoSelecionado, mesSelecionado, novoAnoAberto, erro,
    criarAno,
    excluirAno,
    substituirDados,
    apagarTudo: () => substituirDados(dadosVazios()),
    definirAlerta: (alerta: number) => aplicar({ ...dados.value, alerta }),
    definirPrevisto: (alvo: number, id: string, valor: number) =>
      aplicar(plano.definirPrevisto(dados.value, alvo, id, valor)),
    definirRealizado: (alvo: number, id: string, mes: number, valor: number | null) =>
      aplicar(plano.definirRealizado(dados.value, alvo, id, mes, valor)),
    adicionarCategoria: (alvo: number, nome: string, tipo: TipoCategoria) =>
      aplicar(plano.adicionarCategoria(dados.value, alvo, nome, tipo)),
    renomearCategoria: (id: string, nome: string) =>
      aplicar(plano.renomearCategoria(dados.value, id, nome)),
    removerCategoria: (alvo: number, id: string) =>
      aplicar(plano.removerCategoria(dados.value, alvo, id)),
    reordenarCategoria: (alvo: number, tipo: TipoCategoria, de: number, para: number) =>
      aplicar(plano.reordenarCategoria(dados.value, alvo, tipo, de, para)),
  };
}
