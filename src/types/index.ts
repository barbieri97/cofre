// ============================================================
// Tipos e formatação. Todo valor monetário é um inteiro em CENTAVOS.
// ============================================================

export type TipoCategoria = 'receita' | 'despesa';

export interface Categoria {
  id: string;
  nome: string;
  tipo: TipoCategoria;
}

/** Uma linha da planilha: o previsto do ano e o realizado de cada mês. */
export interface Linha {
  categoriaId: string;
  /** Previsto (receita) ou limite (despesa) do ano inteiro, em centavos */
  previsto: number;
  /** 12 posições, jan..dez. null = não preenchido; 0 = zero lançado. */
  realizado: (number | null)[];
}

export interface AnoOrcamento {
  ano: number;
  /** A ordem das linhas é a ordem exibida */
  linhas: Linha[];
}

export interface Dados {
  versao: 1;
  /** Fração do limite a partir da qual a despesa entra em atenção (0.8 = 80%) */
  alerta: number;
  categorias: Categoria[];
  anos: AnoOrcamento[];
}

export const ANO_MIN = 1990;
export const ANO_MAX = 2100;

export const MESES_ABREV = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
] as const;

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
] as const;

export function mesesVazios(): (number | null)[] {
  return Array(12).fill(null);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const moedaInteira = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL', maximumFractionDigits: 0,
});
const numero = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Evita "-R$ 0,00": arredonda e normaliza o zero negativo. */
function arredondar(centavos: number, passo: number): number {
  return (Math.round(centavos / passo) * passo) / 100 + 0;
}

export function formatCurrency(centavos: number): string {
  return moeda.format(arredondar(centavos, 1));
}

/** Sem centavos, para listas e tabelas. */
export function formatCurrencyInteira(centavos: number): string {
  return moedaInteira.format(arredondar(centavos, 100));
}

/** Sem centavos e sem "R$", para colunas de tabela. */
export function formatInteiro(centavos: number): string {
  return arredondar(centavos, 100).toLocaleString('pt-BR').replace('-', '−');
}

/** Com sinal explícito, para variações. */
export function formatVariacao(centavos: number): string {
  const texto = formatInteiro(Math.abs(centavos));
  if (arredondar(centavos, 100) === 0) return texto;
  return `${centavos > 0 ? '+' : '−'}${texto}`;
}

export function formatPercent(fracao: number, comSinal = false): string {
  const pct = Math.round(fracao * 100) + 0;
  const texto = `${Math.abs(pct).toLocaleString('pt-BR')}%`;
  if (pct < 0) return `−${texto}`;
  return comSinal && pct > 0 ? `+${texto}` : texto;
}

/** Texto editável de um campo de valor: "1.234,50"; vazio quando null. */
export function centavosParaTexto(centavos: number | null): string {
  return centavos === null ? '' : numero.format(centavos / 100);
}

/**
 * Lê o que a pessoa digitou. Vírgula é sempre decimal. Só com pontos, um grupo final de
 * três dígitos é milhar ("1.234" = 1234) e qualquer outro é decimal ("12.5" = 12,50).
 * Retorna null para vazio e undefined para texto que não é um valor válido.
 */
export function textoParaCentavos(texto: string): number | null | undefined {
  const limpo = texto.replace(/R\$|\s/g, '');
  if (limpo === '') return null;
  if (!/^[\d.,]+$/.test(limpo) || !/\d/.test(limpo)) return undefined;
  let normal: string;
  if (limpo.includes(',')) {
    normal = limpo.replace(/\./g, '').replace(',', '.');
  } else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(limpo)) {
    normal = limpo.replace(/\./g, '');
  } else {
    normal = limpo;
  }
  const valor = Number(normal);
  if (!Number.isFinite(valor) || valor > 1e11) return undefined;
  return Math.round(valor * 100 + Number.EPSILON * 100);
}
