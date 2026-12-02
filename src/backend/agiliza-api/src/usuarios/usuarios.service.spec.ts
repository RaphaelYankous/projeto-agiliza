import 'reflect-metadata';
import type { Repository } from 'typeorm';
import { UsuariosService } from './usuarios.service.js';
import { Usuario } from './entities/usuario.entity.js';
import { dadosPessoa, usuario } from '../../test/helpers/fixtures.js';
import { repositoryMock } from '../../test/helpers/mocks.js';

function montar() {
  const repository = repositoryMock(usuario());
  const service = new UsuariosService(repository as unknown as Repository<Usuario>);
  return { service, repository };
}

describe('UsuariosService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('busca pelo email e retorna null para usuário inexistente', async () => {
    const { service, repository } = montar();
    await expect(service.findByEmail(dadosPessoa.email)).resolves.toMatchObject({
      email: dadosPessoa.email,
    });
    expect(repository.findOneBy).toHaveBeenCalledWith({ email: dadosPessoa.email });
    repository.findOneBy.mockResolvedValueOnce(null);
    await expect(service.findByEmail('ausente@example.com')).resolves.toBeNull();
  });

  it('devolve a foto do usuário do token como data URL, lendo só a foto', async () => {
    const { service, repository } = montar();
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0]);
    repository.findOne.mockResolvedValueOnce(Object.assign(usuario(), { fotoPerfil: png }));
    await expect(service.fotoDe('usuario-1')).resolves.toEqual({
      foto: `data:image/png;base64,${png.toString('base64')}`,
    });
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: 'usuario-1' },
      select: { id: true, fotoPerfil: true },
    });
  });

  it.each([
    ['sem foto', Object.assign(usuario(), { fotoPerfil: null })],
    ['inexistente', null],
  ])('devolve foto nula para usuário %s', async (_caso, encontrado) => {
    const { service, repository } = montar();
    repository.findOne.mockResolvedValueOnce(encontrado);
    await expect(service.fotoDe('usuario-1')).resolves.toEqual({ foto: null });
  });

  it('lê só a versão dos tokens do usuário', async () => {
    const { service, repository } = montar();
    repository.findOne.mockResolvedValueOnce(Object.assign(usuario(), { tokenVersao: 3 }));
    await expect(service.versaoToken('usuario-1')).resolves.toBe(3);
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: 'usuario-1' },
      select: { id: true, tokenVersao: true },
    });
  });

  it('informa versão nula para usuário que não existe mais', async () => {
    const { service, repository } = montar();
    repository.findOne.mockResolvedValueOnce(null);
    await expect(service.versaoToken('usuario-1')).resolves.toBeNull();
  });

  it('ao trocar a senha incrementa a versão, revogando os tokens anteriores', async () => {
    const { service, repository } = montar();
    await service.atualizarSenha('usuario-1', 'novo-hash');
    const [id, mudancas] = repository.update.mock.calls[0] as unknown as [
      string,
      { senha: string; tokenVersao: () => string },
    ];
    expect(id).toBe('usuario-1');
    expect(mudancas.senha).toBe('novo-hash');
    expect(mudancas.tokenVersao()).toBe('token_versao + 1');
  });
});
