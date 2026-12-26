import { describe, expect, it } from 'vitest';
import * as p from '@/domain/planejamento';
import { ano, dados } from './fabrica';

const base = dados(ano(2029, { salario: [1005, [500, 700]], casa: [999, [100]] }));
const opcoes = { base: 'previsto' as const, ajusteReceitas: 0, ajusteDespesas: 0 };

describe('copiarAno', () => {
  it('copia o previsto integralmente, sem os lançamentos', () => {
    const novo = p.copiarAno(base, base.anos[0], 2030, opcoes);
    expect(novo.linhas.map((l) => l.previsto)).toEqual([1005, 999]);
    expect(novo.linhas.every((l) => l.realizado.every((v) => v === null))).toBe(true);
  });
  it('ajusta receitas e despesas em separado e arredonda para o centavo', () => {
    const novo = p.copiarAno(base, base.anos[0], 2030, { ...opcoes, ajusteReceitas: 10, ajusteDespesas: -50 });
    expect(novo.linhas.map((l) => l.previsto)).toEqual([1106, 500]);
  });
  it('pode partir do realizado, e reduzir 100% zera', () => {
    const novo = p.copiarAno(base, base.anos[0], 2030, { base: 'realizado', ajusteReceitas: 0, ajusteDespesas: -100 });
    expect(novo.linhas.map((l) => l.previsto)).toEqual([1200, 0]);
  });
});

describe('anos', () => {
  it('valida e sugere a origem', () => {
    const d = dados(ano(2025, {}), ano(2029, {}));
    expect(p.validarNovoAno(d, 2029)).toBe('2029 já existe.');
    expect(p.validarNovoAno(d, NaN)).toMatch(/entre/);
    expect(p.validarNovoAno(d, 2020)).toBeNull();
    expect(p.origemSugerida(d, 2030)).toBe(2029);
    expect(p.origemSugerida(d, 2027)).toBe(2025);
    expect(p.origemSugerida(d, 2020)).toBe(2025);
    expect(p.origemSugerida(dados(), 2020)).toBeNull();
  });
  it('mantém os anos em ordem e limpa categorias sem uso ao excluir', () => {
    const d = p.incluirAno(base, ano(2028, { lazer: [1, []] }));
    expect(d.anos.map((o) => o.ano)).toEqual([2028, 2029]);
    expect(p.excluirAno(d, 2029).categorias.map((c) => c.id)).toEqual(['lazer']);
  });
});

describe('categorias', () => {
  const dois = dados(ano(2029, { casa: [10, [5]] }), ano(2030, { casa: [20, []] }));
  it('remover vale só para o ano', () => {
    const d = p.removerCategoria(dois, 2030, 'casa');
    expect(d.anos.map((o) => o.linhas.length)).toEqual([1, 0]);
    expect(d.categorias.map((c) => c.id)).toEqual(['casa']);
  });
  it('readicionar pelo nome reaproveita a mesma categoria', () => {
    const d = p.adicionarCategoria(p.removerCategoria(dois, 2030, 'casa'), 2030, ' CASA ', 'despesa');
    expect(d.anos[1].linhas[0].categoriaId).toBe('casa');
    expect(() => p.adicionarCategoria(d, 2030, 'Casa', 'despesa')).toThrow(/já está/);
    expect(p.adicionarCategoria(d, 2030, 'Casa', 'receita').categorias).toHaveLength(2);
  });
  it('valida o nome', () => {
    expect(p.validarNome(dois, '  ', 'despesa')).toBeTruthy();
    expect(p.validarNome(dois, 'lazer', 'despesa', 'casa')).toBeTruthy();
    expect(p.validarNome(dois, 'casa', 'despesa', 'casa')).toBeNull();
  });
  it('reordena dentro do tipo e não altera os dados originais', () => {
    const d = dados(ano(2030, { casa: [0, []], salario: [0, []], lazer: [0, []] }));
    const novo = p.reordenarCategoria(d, 2030, 'despesa', 1, 0);
    expect(novo.anos[0].linhas.map((l) => l.categoriaId)).toEqual(['salario', 'lazer', 'casa']);
    expect(d.anos[0].linhas.map((l) => l.categoriaId)).toEqual(['casa', 'salario', 'lazer']);
  });
  it('define previsto e realizado', () => {
    const d = p.definirRealizado(p.definirPrevisto(dois, 2030, 'casa', 77), 2030, 'casa', 3, 0);
    expect(d.anos[1].linhas[0]).toMatchObject({ previsto: 77 });
    expect(d.anos[1].linhas[0].realizado[3]).toBe(0);
    expect(p.mesesPreenchidos(d.anos[1])).toBe(1);
  });
});
