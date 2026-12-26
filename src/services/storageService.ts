// ============================================================
// Persistência no localStorage e formato do backup. Sem cálculo.
// ============================================================

import type { AnoOrcamento, Categoria, Dados, Linha } from '../types';
import { ANO_MAX, ANO_MIN } from '../types';

export const CHAVE = 'cofre_dados';
const APP = 'cofre-orcamento';

export function dadosVazios(): Dados {
  return { versao: 1, alerta: 0.8, categorias: [], anos: [] };
}

type Objeto = Record<string, unknown>;
const ehObjeto = (v: unknown): v is Objeto => typeof v === 'object' && v !== null && !Array.isArray(v);
const ehCentavos = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;

function exigir(condicao: unknown, mensagem: string): asserts condicao {
  if (!condicao) throw new Error(mensagem);
}

/** Confere a estrutura inteira e devolve só os campos conhecidos. Lança erro se algo não bate. */
export function validarDados(bruto: unknown): Dados {
  const INVALIDO = 'O arquivo não é um backup válido do Cofre.';
  exigir(ehObjeto(bruto), INVALIDO);
  exigir(bruto.versao === 1, 'Este backup é de uma versão do Cofre que não é compatível com esta.');
  exigir(typeof bruto.alerta === 'number' && bruto.alerta > 0 && bruto.alerta <= 1, INVALIDO);
  exigir(Array.isArray(bruto.categorias) && Array.isArray(bruto.anos), INVALIDO);

  const ids = new Set<string>();
  const categorias = bruto.categorias.map((c: unknown): Categoria => {
    exigir(ehObjeto(c) && typeof c.id === 'string' && !ids.has(c.id), INVALIDO);
    exigir(typeof c.nome === 'string' && c.nome.trim(), INVALIDO);
    exigir(c.tipo === 'receita' || c.tipo === 'despesa', INVALIDO);
    ids.add(c.id);
    return { id: c.id, nome: c.nome, tipo: c.tipo };
  });

  const vistos = new Set<number>();
  const anos = bruto.anos.map((o: unknown): AnoOrcamento => {
    exigir(ehObjeto(o) && Number.isInteger(o.ano) && Array.isArray(o.linhas), INVALIDO);
    const ano = o.ano as number;
    exigir(ano >= ANO_MIN && ano <= ANO_MAX && !vistos.has(ano), INVALIDO);
    vistos.add(ano);
    const usadas = new Set<string>();
    const linhas = o.linhas.map((l: unknown): Linha => {
      exigir(ehObjeto(l) && typeof l.categoriaId === 'string', INVALIDO);
      exigir(ids.has(l.categoriaId) && !usadas.has(l.categoriaId), INVALIDO);
      usadas.add(l.categoriaId);
      exigir(ehCentavos(l.previsto), INVALIDO);
      exigir(Array.isArray(l.realizado) && l.realizado.length === 12, INVALIDO);
      exigir(l.realizado.every((v: unknown) => v === null || ehCentavos(v)), INVALIDO);
      return { categoriaId: l.categoriaId, previsto: l.previsto, realizado: [...l.realizado] };
    });
    return { ano, linhas };
  });

  return {
    versao: 1, alerta: bruto.alerta, categorias, anos: anos.sort((a, b) => a.ano - b.ano),
  };
}

/** Lança erro se o que está gravado estiver corrompido — quem chama decide o que fazer. */
export function carregar(): Dados {
  const bruto = localStorage.getItem(CHAVE);
  return bruto === null ? dadosVazios() : validarDados(JSON.parse(bruto));
}

/** Lança erro se a gravação falhar (armazenamento cheio ou bloqueado). */
export function salvar(dados: Dados): void {
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

export function gerarBackup(dados: Dados): string {
  return JSON.stringify({ app: APP, ...dados }, null, 2);
}

export function lerBackup(json: string): Dados {
  let bruto: unknown;
  try {
    bruto = JSON.parse(json);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  exigir(
    ehObjeto(bruto) && bruto.app === APP,
    'Este arquivo não é um backup desta versão do Cofre.',
  );
  return validarDados(bruto);
}
