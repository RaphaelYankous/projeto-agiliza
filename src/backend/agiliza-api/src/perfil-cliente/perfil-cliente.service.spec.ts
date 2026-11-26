import type { Repository } from 'typeorm';
import type { Cliente } from '../clientes/entities/cliente.entity.js';
import { PerfilClienteService } from './perfil-cliente.service.js';

describe('PerfilClienteService', () => {
  const clienteRepository = { findOne: vi.fn() };
  const service = new PerfilClienteService(clienteRepository as unknown as Repository<Cliente>);
  const cliente = {
    id: 'cliente-1',
    usuarioId: 'usuario-1',
    usuario: {
      nome: 'Camila',
      sobrenome: 'Ferreira',
      email: 'camila@example.com',
      senha: 'privado',
      cpf: 'privado',
      telefone: 'privado',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    clienteRepository.findOne.mockResolvedValue(cliente);
  });

  it('busca o cliente pelo usuário do token e devolve id, nome, sobrenome e e-mail', async () => {
    const resultado = await service.consultar('usuario-1');
    expect(clienteRepository.findOne).toHaveBeenCalledWith({ where: { usuarioId: 'usuario-1' } });
    expect(resultado).toEqual({
      id: 'cliente-1',
      nome: 'Camila',
      sobrenome: 'Ferreira',
      email: 'camila@example.com',
    });
    expect(JSON.stringify(resultado)).not.toMatch(/senha|cpf|telefone|privado/);
  });

  it('retorna 404 quando o token não está vinculado a um cliente', async () => {
    clienteRepository.findOne.mockResolvedValue(null);
    await expect(service.consultar('outro-usuario')).rejects.toMatchObject({ status: 404 });
  });

});