// ============================================================
// Comparativo entre um ano e a média dos N anos imediatamente anteriores.
// Com N = 1 é exatamente a aba "Comparativo" da planilha.
// ============================================================

import type { AnoOrcamento, Categoria, Dados, TipoCategoria } from '../types';
import { linhasDoTipo, resumirAno, somar } from './orcamento';

export const PERIODOS = [1, 2, 5, 10] as const;
export type Periodo = typeof PERIODOS[number];

export interface ItemComparado {
  nome: string;
  /** Médias por mês com lançamento */
  mediaBase: number;
  mediaAtual: number;
  /** null quando um dos lados não tem mês lançado */
  variacao: number | null;
  /** null também quando a base é zero */
  variacaoPct: number | null;
  totalBase: number;
  totalAtual: number;
}

export interface Comparativo {
  mesesBase: number;
  mesesAtual: number;
  receitas: ItemComparado;
  despesas: ItemComparado;
  saldo: ItemComparado;
  porReceita: ItemComparado[];
  porDespesa: ItemComparado[];
}

/** Meses em que receitas + despesas > 0 (mesma regra da planilha). */
export function mesesComLancamento(dados: Dados, ano: AnoOrcamento): number {
  const { totalReceitas, totalDespesas } = resumirAno(dados, ano);
  return totalReceitas.meses.filter(
    (r, m) => (r ?? 0) + (totalDespesas.meses[m] ?? 0) > 0,
  ).length;
}

export function anosDoPeriodo(ano: number, periodo: number): number[] {
  return Array.from({ length: periodo }, (_, i) => ano - periodo + i);
}

/** Anos do período sem nenhum lançamento; vazio = comparação disponível. */
export function anosFaltantes(dados: Dados, ano: number, periodo: number): number[] {
  return anosDoPeriodo(ano, periodo).filter((a) => {
    const orc = dados.anos.find((o) => o.ano === a);
    return !orc || mesesComLancamento(dados, orc) === 0;
  });
}

function comparar(
  nome: string, totalBase: number, totalAtual: number, mesesBase: number, mesesAtual: number,
): ItemComparado {
  const mediaBase = mesesBase ? totalBase / mesesBase : 0;
  const mediaAtual = mesesAtual ? totalAtual / mesesAtual : 0;
  const variacao = mesesBase && mesesAtual ? mediaAtual - mediaBase : null;
  return {
    nome,
    mediaBase,
    mediaAtual,
    variacao,
    // Divide pelo módulo: com saldo anterior negativo, melhorar continua sendo positivo.
    variacaoPct: variacao === null || mediaBase === 0 ? null : variacao / Math.abs(mediaBase),
    totalBase,
    totalAtual,
  };
}

export function calcularComparativo(dados: Dados, ano: number, periodo: number): Comparativo | null {
  const atual = dados.anos.find((o) => o.ano === ano);
  if (!atual || anosFaltantes(dados, ano, periodo).length) return null;
  const periodoAnos = anosDoPeriodo(ano, periodo);
  const base = dados.anos.filter((o) => periodoAnos.includes(o.ano));

  const mesesBase = base.reduce((acc, o) => acc + mesesComLancamento(dados, o), 0);
  const mesesAtual = mesesComLancamento(dados, atual);

  const totais = (anos: AnoOrcamento[]) => {
    const mapa = new Map<string, number>();
    for (const o of anos) {
      for (const l of o.linhas) {
        mapa.set(l.categoriaId, (mapa.get(l.categoriaId) ?? 0) + somar(l.realizado));
      }
    }
    return mapa;
  };
  const totaisBase = totais(base);
  const totaisAtual = totais([atual]);

  /** Ordem do ano atual primeiro, depois as categorias que só existem no período. */
  const categorias = (tipo: TipoCategoria): Categoria[] => {
    const vistas = new Map<string, Categoria>();
    for (const o of [atual, ...[...base].sort((a, b) => b.ano - a.ano)]) {
      for (const { categoria } of linhasDoTipo(dados, o, tipo)) vistas.set(categoria.id, categoria);
    }
    return [...vistas.values()];
  };
  const porTipo = (tipo: TipoCategoria) => categorias(tipo).map((c) => comparar(
    c.nome, totaisBase.get(c.id) ?? 0, totaisAtual.get(c.id) ?? 0, mesesBase, mesesAtual,
  ));
  const total = (nome: string, itens: ItemComparado[]) => comparar(
    nome,
    itens.reduce((acc, i) => acc + i.totalBase, 0),
    itens.reduce((acc, i) => acc + i.totalAtual, 0),
    mesesBase, mesesAtual,
  );

  const porReceita = porTipo('receita');
  const porDespesa = porTipo('despesa');
  const receitas = total('Receitas', porReceita);
  const despesas = total('Despesas', porDespesa);
  return {
    mesesBase,
    mesesAtual,
    receitas,
    despesas,
    saldo: comparar(
      'Saldo',
      receitas.totalBase - despesas.totalBase,
      receitas.totalAtual - despesas.totalAtual,
      mesesBase, mesesAtual,
    ),
    porReceita,
    porDespesa,
  };
}
