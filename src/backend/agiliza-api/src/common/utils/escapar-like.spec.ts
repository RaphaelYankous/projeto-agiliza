import { escaparLike } from './escapar-like.js';

describe('escaparLike', () => {
  it('escapa %, _ e a própria barra', () => {
    expect(escaparLike('100%_off\\')).toBe('100\\%\\_off\\\\');
  });

  it('mantém texto comum', () => {
    expect(escaparLike('Barbearia Central')).toBe('Barbearia Central');
  });
});
