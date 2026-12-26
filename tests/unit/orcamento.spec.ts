import { describe, expect, it } from 'vitest';
import { calcularStatus, resumirAno } from '@/domain/orcamento';
import { calcularSaldo } from '@/domain/saldo';
import { ano, dados } from './fabrica';

describe('calcularStatus', () => {
  it.each([
    [0, 0, 'vazio'], [0, 500, 'vazio'], [1000, 999, 'andamento'],
    [1000, 1000, 'meta'], [1000, 1500, 'meta'],
  ])('receita: previsto %i, realizado %i → %s', (p, r, s) => {
    expect(calcularStatus('receita', p, r, 0.8)).toBe(s);
  });
  it.each([
    [0, 0, 'vazio'], [0, 1, 'sem-limite'], [1000, 0, 'ok'], [1000, 799, 'ok'],
    [1000, 800, 'atencao'], [1000, 999, 'atencao'], [1000, 1000, 'limite'], [1000, 1001, 'estourou'],
  ])('despesa: limite %i, realizado %i → %s', (p, r, s) => {
    expect(calcularStatus('despesa', p, r, 0.8)).toBe(s);
  });
});

describe('resumirAno e calcularSaldo', () => {
  const d = dados(ano(2030, {
    salario: [1200, [100, null, 300]],
    casa: [600, [50, null, 0]],
    lazer: [0, [null, null, 400]],
  }));
  const r = resumirAno(d, d.anos[0]);

  it('totaliza por tipo', () => {
    expect(r.totalReceitas).toMatchObject({ previsto: 1200, previstoMes: 100, realizado: 400, restante: 800 });
    expect(r.totalDespesas).toMatchObject({ previsto: 600, realizado: 450, fracao: 0.75, status: 'ok' });
    expect(r.despesas.map((l) => l.status)).toEqual(['ok', 'sem-limite']);
  });

  it('mês vazio fica sem saldo e o acumulado segue depois dele', () => {
    const s = calcularSaldo(r);
    expect(s.previsto).toBe(600);
    expect(s.realizado).toBe(-50);
    expect(s.meses.slice(0, 4).map((m) => m.realizado)).toEqual([50, null, -100, null]);
    expect(s.meses.slice(0, 4).map((m) => m.realizadoAcumulado)).toEqual([50, null, -50, null]);
    expect(s.meses[11].previstoAcumulado).toBe(600);
  });

  it('zero lançado conta como mês preenchido', () => {
    const z = dados(ano(2030, { casa: [600, [0]] }));
    expect(calcularSaldo(resumirAno(z, z.anos[0])).meses[0].realizado).toBe(0);
  });
});
