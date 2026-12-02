import { BadRequestException } from '@nestjs/common';
import { diasDoPeriodo, resolverPeriodo } from './periodo.js';

const AGORA = new Date(2030, 9, 30, 15, 0);

describe('resolverPeriodo', () => {
  it('usa os últimos 30 dias até hoje quando não há datas', () => {
    const periodo = resolverPeriodo(undefined, undefined, AGORA);

    expect(periodo).toMatchObject({ de: '2030-10-01', ate: '2030-10-30', dias: 30 });
    expect(periodo.inicio).toEqual(new Date(2030, 9, 1));
    expect(periodo.fim).toEqual(new Date(2030, 9, 31));
    expect(periodo.anteriorInicio).toEqual(new Date(2030, 8, 1));
  });

  it('aceita um intervalo explícito e calcula o período anterior com a mesma duração', () => {
    const periodo = resolverPeriodo('2030-10-10', '2030-10-16', AGORA);

    expect(periodo.dias).toBe(7);
    expect(periodo.anteriorInicio).toEqual(new Date(2030, 9, 3));
    expect(diasDoPeriodo(periodo)).toEqual([
      '2030-10-10',
      '2030-10-11',
      '2030-10-12',
      '2030-10-13',
      '2030-10-14',
      '2030-10-15',
      '2030-10-16',
    ]);
  });

  it('recusa data final antes da inicial', () => {
    expect(() => resolverPeriodo('2030-10-16', '2030-10-10', AGORA)).toThrow(BadRequestException);
  });

  it('recusa períodos maiores que um ano', () => {
    expect(() => resolverPeriodo('2029-01-01', '2030-10-10', AGORA)).toThrow(/no máximo 366 dias/);
  });
});
