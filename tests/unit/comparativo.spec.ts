import { describe, expect, it } from 'vitest';
import { anosFaltantes, calcularComparativo } from '@/domain/comparativo';
import { ano, dados } from './fabrica';

describe('comparativo', () => {
  it('usa a média dos meses com lançamento de cada lado', () => {
    const d = dados(
      ano(2029, { salario: [0, [1000, 1000]], casa: [0, [400, 200]] }),
      ano(2030, { salario: [0, [1500]], casa: [0, [240]] }),
    );
    const c = calcularComparativo(d, 2030, 1)!;
    expect([c.mesesBase, c.mesesAtual]).toEqual([2, 1]);
    expect(c.receitas).toMatchObject({ mediaBase: 1000, mediaAtual: 1500, variacao: 500, variacaoPct: 0.5 });
    expect(c.despesas).toMatchObject({ mediaBase: 300, mediaAtual: 240, variacao: -60, variacaoPct: -0.2 });
    expect(c.saldo).toMatchObject({ mediaBase: 700, mediaAtual: 1260, totalBase: 1400, totalAtual: 1260 });
  });

  it('mês só com zeros não entra na média', () => {
    const d = dados(ano(2029, { casa: [0, [400, 0]] }), ano(2030, { casa: [0, [100]] }));
    expect(calcularComparativo(d, 2030, 1)!.mesesBase).toBe(1);
  });

  it.each([1, 2, 5, 10])('compara com a média dos últimos %i anos', (n) => {
    // Ano 2020+i gasta (i + 1) * 100 em um único mês; 2030 gasta 5000.
    const d = dados(
      ...Array.from({ length: 10 }, (_, i) => ano(2020 + i, { casa: [0, [(i + 1) * 100]] })),
      ano(2030, { casa: [0, [5000]] }),
    );
    const c = calcularComparativo(d, 2030, n)!;
    const esperados = Array.from({ length: n }, (_, k) => (10 - k) * 100);
    expect(c.mesesBase).toBe(n);
    expect(c.despesas.mediaBase).toBe(esperados.reduce((a, b) => a + b) / n);
  });

  it('exige todos os anos do período, e um ano sem lançamentos conta como faltante', () => {
    const d = dados(
      ano(2027, { casa: [0, [100]] }), ano(2028, { casa: [500, []] }),
      ano(2029, { casa: [0, [100]] }), ano(2030, { casa: [0, [100]] }),
    );
    expect(anosFaltantes(d, 2030, 1)).toEqual([]);
    expect(anosFaltantes(d, 2030, 5)).toEqual([2025, 2026, 2028]);
    expect(calcularComparativo(d, 2030, 2)).toBeNull();
  });

  it('categoria ausente em um dos lados conta como zero', () => {
    const d = dados(ano(2029, { lazer: [0, [300]] }), ano(2030, { casa: [0, [100]] }));
    const c = calcularComparativo(d, 2030, 1)!;
    expect(c.porDespesa.map((i) => [i.nome, i.variacao, i.variacaoPct])).toEqual([
      ['Casa', 100, null], ['Lazer', -300, -1],
    ]);
  });

  it('sem lançamentos no ano atual, não há variação', () => {
    const d = dados(ano(2029, { casa: [0, [300]] }), ano(2030, { casa: [100, []] }));
    expect(calcularComparativo(d, 2030, 1)!.despesas).toMatchObject({ variacao: null, variacaoPct: null });
  });

  it('melhora sobre saldo negativo dá percentual positivo', () => {
    const d = dados(
      ano(2029, { casa: [0, [100]] }),
      ano(2030, { salario: [0, [50]], casa: [0, [100]] }),
    );
    expect(calcularComparativo(d, 2030, 1)!.saldo.variacaoPct).toBe(0.5);
  });
});
