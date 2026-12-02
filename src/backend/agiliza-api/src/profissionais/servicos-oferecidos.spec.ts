import { profissionalOferece } from './servicos-oferecidos.js';

describe('profissionalOferece', () => {
  it('aceita serviço vinculado ao profissional', () => {
    expect(profissionalOferece([{ id: 'corte' }, { id: 'barba' }], 'barba')).toBe(true);
  });

  it('recusa serviço que o profissional não faz', () => {
    expect(profissionalOferece([{ id: 'corte' }], 'barba')).toBe(false);
  });

  it.each([undefined, []])(
    'aceita qualquer serviço para profissional sem vínculos (%j)',
    (servicos) => {
      expect(profissionalOferece(servicos, 'barba')).toBe(true);
    },
  );
});
