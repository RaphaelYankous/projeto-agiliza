import bcrypt from 'bcrypt';
import { SALT_ROUNDS, conferirSenha, hashSenha } from './senha.js';

vi.mock('bcrypt', () => ({
  default: { hash: vi.fn(async () => 'hash-gerado'), compare: vi.fn(async () => true) },
}));

describe('senha', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gera o hash com o custo padrão', async () => {
    await expect(hashSenha('Senha123!')).resolves.toBe('hash-gerado');
    expect(bcrypt.hash).toHaveBeenCalledWith('Senha123!', SALT_ROUNDS);
  });

  it('confere a senha contra o hash armazenado', async () => {
    await expect(conferirSenha('Senha123!', 'hash-armazenado')).resolves.toBe(true);
    expect(bcrypt.compare).toHaveBeenCalledWith('Senha123!', 'hash-armazenado');
  });

  it('compara contra um hash fictício e recusa quando não há hash armazenado', async () => {
    await expect(conferirSenha('Senha123!', null)).resolves.toBe(false);
    expect(bcrypt.compare).toHaveBeenCalledWith('Senha123!', expect.stringMatching(/^\$2b\$10\$/));
  });
});
