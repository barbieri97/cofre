// ============================================================
// Orçamento do ano: totais, percentuais e status de cada linha.
// Reproduz as fórmulas das abas "Orçamento <ano>" da planilha.
// ============================================================

import type { AnoOrcamento, Categoria, Dados, Linha, TipoCategoria } from '../types';

export type Status =
  | 'vazio' | 'andamento' | 'meta'
  | 'sem-limite' | 'ok' | 'atencao' | 'limite' | 'estourou';

export const ROTULO_STATUS: Record<Status, string> = {
  vazio: '–',
  andamento: 'Em andamento',
  meta: 'Meta atingida',
  'sem-limite': 'Sem limite previsto',
  ok: 'OK',
  atencao: 'Atenção',
  limite: 'Limite atingido',
  estourou: 'Estourou',
};

export interface Resumo {
  previsto: number;
  previstoMes: number;
  realizado: number;
  /** "A realizar" nas receitas, "Restante" nas despesas */
  restante: number;
  /** Fração do previsto; null quando não há previsto */
  fracao: number | null;
  status: Status;
  meses: (number | null)[];
}

export interface LinhaResumo extends Resumo {
  categoria: Categoria;
}

export interface ResumoAno {
  ano: number;
  receitas: LinhaResumo[];
  despesas: LinhaResumo[];
  totalReceitas: Resumo;
  totalDespesas: Resumo;
}

export function somar(valores: (number | null)[]): number {
  return valores.reduce<number>((acc, v) => acc + (v ?? 0), 0);
}

export function calcularStatus(
  tipo: TipoCategoria, previsto: number, realizado: number, alerta: number,
): Status {
  if (tipo === 'receita') {
    if (previsto === 0) return 'vazio';
    return realizado >= previsto ? 'meta' : 'andamento';
  }
  if (previsto === 0) return realizado > 0 ? 'sem-limite' : 'vazio';
  if (realizado > previsto) return 'estourou';
  if (realizado === previsto) return 'limite';
  return realizado / previsto >= alerta ? 'atencao' : 'ok';
}

export function resumir(
  tipo: TipoCategoria, previsto: number, meses: (number | null)[], alerta: number,
): Resumo {
  const realizado = somar(meses);
  return {
    previsto,
    previstoMes: previsto / 12,
    realizado,
    restante: previsto - realizado,
    fracao: previsto === 0 ? null : realizado / previsto,
    status: calcularStatus(tipo, previsto, realizado, alerta),
    meses,
  };
}

/** Soma mês a mês; o mês só é null se nenhuma linha o preencheu. */
export function somarMeses(linhas: Pick<Linha, 'realizado'>[]): (number | null)[] {
  return Array.from({ length: 12 }, (_, m) => {
    const preenchidos = linhas.map((l) => l.realizado[m]).filter((v) => v !== null);
    return preenchidos.length ? somar(preenchidos) : null;
  });
}

export function linhasDoTipo(
  dados: Pick<Dados, 'categorias'>, ano: AnoOrcamento, tipo: TipoCategoria,
): { linha: Linha; categoria: Categoria }[] {
  const porId = new Map(dados.categorias.map((c) => [c.id, c]));
  return ano.linhas.flatMap((linha) => {
    const categoria = porId.get(linha.categoriaId);
    return categoria?.tipo === tipo ? [{ linha, categoria }] : [];
  });
}

export function resumirAno(dados: Dados, ano: AnoOrcamento): ResumoAno {
  const montar = (tipo: TipoCategoria) => {
    const itens = linhasDoTipo(dados, ano, tipo);
    return {
      linhas: itens.map(({ linha, categoria }) => ({
        categoria,
        ...resumir(tipo, linha.previsto, linha.realizado, dados.alerta),
      })),
      total: resumir(
        tipo,
        itens.reduce((acc, i) => acc + i.linha.previsto, 0),
        somarMeses(itens.map((i) => i.linha)),
        dados.alerta,
      ),
    };
  };
  const receitas = montar('receita');
  const despesas = montar('despesa');
  return {
    ano: ano.ano,
    receitas: receitas.linhas,
    despesas: despesas.linhas,
    totalReceitas: receitas.total,
    totalDespesas: despesas.total,
  };
}
