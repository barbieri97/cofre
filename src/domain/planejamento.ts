// ============================================================
// Criação de anos e edição do planejamento. Funções puras: recebem os
// dados e devolvem dados novos, sem alterar os originais.
// ============================================================

import type { AnoOrcamento, Dados, TipoCategoria } from '../types';
import { ANO_MAX, ANO_MIN, generateId, mesesVazios } from '../types';
import { somar } from './orcamento';

export type BaseCopia = 'previsto' | 'realizado';

export interface OpcoesCopia {
  base: BaseCopia;
  /** Percentuais com sinal: 10 aumenta 10%, -10 reduz 10%, 0 mantém */
  ajusteReceitas: number;
  ajusteDespesas: number;
}

export function buscarAno(dados: Dados, ano: number): AnoOrcamento | undefined {
  return dados.anos.find((o) => o.ano === ano);
}

/** Mensagem de erro, ou null se o ano pode ser criado. */
export function validarNovoAno(dados: Dados, ano: number): string | null {
  if (!Number.isInteger(ano) || ano < ANO_MIN || ano > ANO_MAX) {
    return `Informe um ano entre ${ANO_MIN} e ${ANO_MAX}.`;
  }
  return buscarAno(dados, ano) ? `${ano} já existe.` : null;
}

/** O ano existente mais recente antes de `ano`; na falta, o mais próximo depois dele. */
export function origemSugerida(dados: Dados, ano: number): number | null {
  const anos = dados.anos.map((o) => o.ano).sort((a, b) => a - b);
  const anteriores = anos.filter((a) => a < ano);
  return anteriores[anteriores.length - 1] ?? anos.find((a) => a > ano) ?? null;
}

/** Quantos meses têm ao menos um campo preenchido. */
export function mesesPreenchidos(ano: AnoOrcamento): number {
  return Array.from({ length: 12 }, (_, m) => ano.linhas.some((l) => l.realizado[m] !== null))
    .filter(Boolean).length;
}

export function anoEmBranco(ano: number): AnoOrcamento {
  return { ano, linhas: [] };
}

/** Copia categorias e valores anuais; os lançamentos começam vazios. */
export function copiarAno(
  dados: Dados, origem: AnoOrcamento, ano: number, opcoes: OpcoesCopia,
): AnoOrcamento {
  const tipoDe = new Map(dados.categorias.map((c) => [c.id, c.tipo]));
  return {
    ano,
    linhas: origem.linhas.map((l) => {
      const valor = opcoes.base === 'previsto' ? l.previsto : somar(l.realizado);
      const ajuste = tipoDe.get(l.categoriaId) === 'receita'
        ? opcoes.ajusteReceitas : opcoes.ajusteDespesas;
      return {
        categoriaId: l.categoriaId,
        previsto: Math.max(0, Math.round((valor * (100 + ajuste)) / 100)),
        realizado: mesesVazios(),
      };
    }),
  };
}

export function incluirAno(dados: Dados, novo: AnoOrcamento): Dados {
  return { ...dados, anos: [...dados.anos, novo].sort((a, b) => a.ano - b.ano) };
}

/** Remove categorias que não aparecem em ano nenhum. */
function limparOrfas(dados: Dados): Dados {
  const usadas = new Set(dados.anos.flatMap((o) => o.linhas.map((l) => l.categoriaId)));
  return { ...dados, categorias: dados.categorias.filter((c) => usadas.has(c.id)) };
}

export function excluirAno(dados: Dados, ano: number): Dados {
  return limparOrfas({ ...dados, anos: dados.anos.filter((o) => o.ano !== ano) });
}

function alterarAno(dados: Dados, ano: number, fn: (o: AnoOrcamento) => AnoOrcamento): Dados {
  return { ...dados, anos: dados.anos.map((o) => (o.ano === ano ? fn(o) : o)) };
}

export function definirPrevisto(dados: Dados, ano: number, categoriaId: string, valor: number): Dados {
  return alterarAno(dados, ano, (o) => ({
    ...o,
    linhas: o.linhas.map((l) => (l.categoriaId === categoriaId ? { ...l, previsto: valor } : l)),
  }));
}

export function definirRealizado(
  dados: Dados, ano: number, categoriaId: string, mes: number, valor: number | null,
): Dados {
  return alterarAno(dados, ano, (o) => ({
    ...o,
    linhas: o.linhas.map((l) => (l.categoriaId === categoriaId
      ? { ...l, realizado: l.realizado.map((v, m) => (m === mes ? valor : v)) }
      : l)),
  }));
}

const chaveNome = (nome: string) => nome.trim().toLocaleLowerCase('pt-BR');

/** Mensagem de erro, ou null se o nome serve. Nomes são únicos por tipo, em todos os anos. */
export function validarNome(
  dados: Dados, nome: string, tipo: TipoCategoria, ignorarId?: string,
): string | null {
  if (!nome.trim()) return 'Informe um nome.';
  const repetida = dados.categorias.some(
    (c) => c.id !== ignorarId && c.tipo === tipo && chaveNome(c.nome) === chaveNome(nome),
  );
  return repetida ? `Já existe uma categoria "${nome.trim()}".` : null;
}

/**
 * Adiciona a categoria ao ano. Se outro ano já tem uma com o mesmo nome e tipo, reaproveita
 * a mesma, para que os dois anos sejam comparáveis. Lança erro se ela já está neste ano.
 */
export function adicionarCategoria(
  dados: Dados, ano: number, nome: string, tipo: TipoCategoria,
): Dados {
  if (!nome.trim()) throw new Error('Informe um nome.');
  const existente = dados.categorias.find(
    (c) => c.tipo === tipo && chaveNome(c.nome) === chaveNome(nome),
  );
  if (existente && buscarAno(dados, ano)?.linhas.some((l) => l.categoriaId === existente.id)) {
    throw new Error(`"${existente.nome}" já está em ${ano}.`);
  }
  const categoria = existente ?? { id: generateId(), nome: nome.trim(), tipo };
  const comCategoria = existente
    ? dados : { ...dados, categorias: [...dados.categorias, categoria] };
  return alterarAno(comCategoria, ano, (o) => ({
    ...o,
    linhas: [...o.linhas, { categoriaId: categoria.id, previsto: 0, realizado: mesesVazios() }],
  }));
}

export function renomearCategoria(dados: Dados, id: string, nome: string): Dados {
  return {
    ...dados,
    categorias: dados.categorias.map((c) => (c.id === id ? { ...c, nome: nome.trim() } : c)),
  };
}

export function removerCategoria(dados: Dados, ano: number, id: string): Dados {
  return limparOrfas(alterarAno(dados, ano, (o) => ({
    ...o, linhas: o.linhas.filter((l) => l.categoriaId !== id),
  })));
}

/** Move a categoria entre as do mesmo tipo; índices relativos à lista daquele tipo. */
export function reordenarCategoria(
  dados: Dados, ano: number, tipo: TipoCategoria, de: number, para: number,
): Dados {
  const tipoDe = new Map(dados.categorias.map((c) => [c.id, c.tipo]));
  return alterarAno(dados, ano, (o) => {
    const doTipo = o.linhas.filter((l) => tipoDe.get(l.categoriaId) === tipo);
    const outras = o.linhas.filter((l) => tipoDe.get(l.categoriaId) !== tipo);
    const [movida] = doTipo.splice(de, 1);
    if (!movida) return o;
    doTipo.splice(para, 0, movida);
    return { ...o, linhas: tipo === 'receita' ? [...doTipo, ...outras] : [...outras, ...doTipo] };
  });
}
