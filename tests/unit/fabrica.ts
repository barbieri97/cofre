import type { AnoOrcamento, Categoria, Dados } from '@/types';

/** Dados fictícios. Valores em centavos. */
export const CATEGORIAS: Categoria[] = [
  { id: 'salario', nome: 'Salário', tipo: 'receita' },
  { id: 'casa', nome: 'Casa', tipo: 'despesa' },
  { id: 'lazer', nome: 'Lazer', tipo: 'despesa' },
];

/** ano(2030, { casa: [limite, [jan, fev, ...]] }) — meses omitidos ficam vazios. */
export function ano(a: number, linhas: Record<string, [number, (number | null)[]]>): AnoOrcamento {
  return {
    ano: a,
    linhas: Object.entries(linhas).map(([categoriaId, [previsto, meses]]) => ({
      categoriaId,
      previsto,
      realizado: Array.from({ length: 12 }, (_, m) => meses[m] ?? null),
    })),
  };
}

export function dados(...anos: AnoOrcamento[]): Dados {
  return { versao: 1, alerta: 0.8, categorias: CATEGORIAS, anos };
}
