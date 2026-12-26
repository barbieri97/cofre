import { beforeEach, describe, expect, it } from 'vitest';
import { CHAVE, carregar, dadosVazios, gerarBackup, lerBackup, salvar } from '@/services/storageService';
import { centavosParaTexto, formatPercent, formatVariacao, textoParaCentavos } from '@/types';
import { ano, dados } from './fabrica';

const d = dados(ano(2029, { casa: [10, [5, 0]] }), ano(2030, { salario: [20, []] }));

describe('persistência', () => {
  beforeEach(() => localStorage.clear());

  it('começa vazio e relê o que salvou', () => {
    expect(carregar()).toEqual(dadosVazios());
    salvar(d);
    expect(carregar()).toEqual(d);
  });
  it('acusa conteúdo ilegível em vez de devolver vazio', () => {
    localStorage.setItem(CHAVE, '{');
    expect(() => carregar()).toThrow();
  });
  it('backup vai e volta igual', () => {
    expect(lerBackup(gerarBackup(d))).toEqual(d);
  });
  it('recusa arquivos que não são deste formato', () => {
    expect(() => lerBackup('oi')).toThrow(/JSON/);
    expect(() => lerBackup('{"version":4,"registros":[]}')).toThrow(/não é um backup/);
  });
  it.each<[string, (o: any) => void]>([
    ['versão desconhecida', (o) => { o.versao = 2; }],
    ['valor quebrado', (o) => { o.anos[0].linhas[0].previsto = 1.5; }],
    ['valor negativo', (o) => { o.anos[0].linhas[0].realizado[0] = -1; }],
    ['menos de 12 meses', (o) => { o.anos[0].linhas[0].realizado.pop(); }],
    ['categoria inexistente', (o) => { o.anos[0].linhas[0].categoriaId = 'x'; }],
    ['ano repetido', (o) => { o.anos[1].ano = 2029; }],
  ])('recusa %s', (_, estragar) => {
    const o = JSON.parse(gerarBackup(d));
    estragar(o);
    expect(() => lerBackup(JSON.stringify(o))).toThrow();
  });
});

describe('formatação', () => {
  it.each([
    ['', null], ['0', 0], ['12', 1200], ['12,5', 1250], ['12.5', 1250], ['1.234', 123400],
    ['1.234,56', 123456], ['1234.56', 123456], ['R$ 10', 1000], ['0,29', 29], ['1,005', 101],
    ['abc', undefined], [',', undefined], ['1,2,3', undefined], ['-5', undefined],
  ])('lê %j como %j', (texto, esperado) => {
    expect(textoParaCentavos(texto)).toBe(esperado);
  });
  it('formata', () => {
    expect(centavosParaTexto(123456)).toBe('1.234,56');
    expect(centavosParaTexto(null)).toBe('');
    expect(formatPercent(-0.164, true)).toBe('−16%');
    expect(formatPercent(0.48, true)).toBe('+48%');
    expect(formatVariacao(-12345)).toBe('−123');
    expect(formatVariacao(-20)).toBe('0');
  });
});
