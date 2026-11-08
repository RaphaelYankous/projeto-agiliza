import { alinhadoAoPasso, PASSO_HORARIO_MINUTOS, primeiroHorarioAlinhado } from './regras-horario.js';

describe('regras de horário', () => {
  it('usa passo de 30 minutos', () => {
    expect(PASSO_HORARIO_MINUTOS).toBe(30);
  });

  it.each([
    [0, true],
    [8 * 60, true],
    [8 * 60 + 30, true],
    [8 * 60 + 15, false],
    [8 * 60 + 25, false],
    [23 * 60 + 59, false],
  ])('alinhadoAoPasso(%i) = %s', (minutos, esperado) => {
    expect(alinhadoAoPasso(minutos)).toBe(esperado);
  });

  it.each([
    [8 * 60, 8 * 60],
    [8 * 60 + 1, 8 * 60 + 30],
    [8 * 60 + 15, 8 * 60 + 30],
    [8 * 60 + 30, 8 * 60 + 30],
    [8 * 60 + 31, 9 * 60],
  ])('primeiroHorarioAlinhado(%i) = %i', (minutos, esperado) => {
    expect(primeiroHorarioAlinhado(minutos)).toBe(esperado);
  });
});
