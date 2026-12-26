// ============================================================
// Saldo (receitas – despesas) do mês e acumulado, linhas 26–31 da planilha.
// ============================================================

import type { ResumoAno } from './orcamento';

export interface MesSaldo {
  previsto: number;
  /** null quando nenhum campo do mês foi preenchido (zero conta como preenchido) */
  realizado: number | null;
  previstoAcumulado: number;
  realizadoAcumulado: number | null;
}

export interface SaldoAno {
  previsto: number;
  realizado: number;
  meses: MesSaldo[];
}

export function calcularSaldo(resumo: ResumoAno): SaldoAno {
  const previsto = resumo.totalReceitas.previsto - resumo.totalDespesas.previsto;
  let acumulado = 0;
  const meses = Array.from({ length: 12 }, (_, m): MesSaldo => {
    const receita = resumo.totalReceitas.meses[m];
    const despesa = resumo.totalDespesas.meses[m];
    const realizado = receita === null && despesa === null
      ? null
      : (receita ?? 0) - (despesa ?? 0);
    acumulado += realizado ?? 0;
    return {
      previsto: previsto / 12,
      realizado,
      // Multiplica antes de dividir para dezembro bater exato com o previsto anual.
      previstoAcumulado: (previsto * (m + 1)) / 12,
      realizadoAcumulado: realizado === null ? null : acumulado,
    };
  });
  return { previsto, realizado: acumulado, meses };
}
