import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { EmailService } from '../email/email.service.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { ClienteEstabelecimento } from './entities/cliente-estabelecimento.entity.js';
import { PremioFidelidade } from './entities/premio-fidelidade.entity.js';
import { FidelidadeClienteService } from './fidelidade-cliente.service.js';

const cliente = {
  id: 'cliente-1',
  usuarioId: 'usuario-cliente',
  usuario: { nome: 'Ana', sobrenome: 'Silva', email: 'ana@example.com' },
} as Cliente;

const premio = {
  id: 'premio-1',
  estabelecimentoId: 'estabelecimento-1',
  servicoId: 'servico-1',
  desconto: 50,
  pontosNecessarios: 200,
  servico: { id: 'servico-1', nome: 'Corte' },
} as PremioFidelidade;

const estabelecimento = {
  id: 'estabelecimento-1',
  nome: 'Barbearia Central',
  fidelidade: true,
  gestorId: 'usuario-gestor',
} as Estabelecimento;

function montar() {
  let transacaoConcluida = false;
  const clienteRepository = { findOne: vi.fn().mockResolvedValue(cliente) };
  const saldoRepository = { find: vi.fn().mockResolvedValue([]) };
  const manager = {
    findOne: vi.fn(),
    save: vi.fn(async (_entidade: unknown, saldo: ClienteEstabelecimento) => saldo),
  };
  const dataSource = {
    transaction: vi.fn(async (operacao: (valor: typeof manager) => unknown) => {
      const resultado = await operacao(manager);
      transacaoConcluida = true;
      return resultado;
    }),
  };
  const emailService = {
    enviarComprovanteResgate: vi.fn(async () => {
      expect(transacaoConcluida).toBe(true);
      return true;
    }),
    enviarComprovanteResgateGestor: vi.fn(async () => {
      expect(transacaoConcluida).toBe(true);
      return true;
    }),
  };
  const service = new FidelidadeClienteService(
    clienteRepository as unknown as Repository<Cliente>,
    saldoRepository as unknown as Repository<ClienteEstabelecimento>,
    dataSource as never,
    emailService as unknown as EmailService,
  );

  return { service, clienteRepository, saldoRepository, dataSource, manager, emailService };
}

describe('FidelidadeClienteService', () => {
  describe('listarMeusPontos', () => {
    it('lista os saldos e dados dos estabelecimentos vinculados, incluindo saldo zero e foto', async () => {
      const { service, clienteRepository, saldoRepository } = montar();
      const imagem = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
      saldoRepository.find.mockResolvedValueOnce([
        {
          pontos: 0,
          estabelecimento: {
            id: 'estabelecimento-1',
            nome: 'Barbearia Central',
            fotoPerfil: imagem,
            fidelidade: false,
          },
        },
      ]);

      await expect(service.listarMeusPontos('usuario-cliente')).resolves.toEqual([
        {
          id: 'estabelecimento-1',
          nome: 'Barbearia Central',
          foto: `data:image/png;base64,${imagem.toString('base64')}`,
          fidelidade: false,
          pontos: 0,
        },
      ]);
      expect(clienteRepository.findOne).toHaveBeenCalledWith({ where: { usuarioId: 'usuario-cliente' } });
      expect(saldoRepository.find).toHaveBeenCalledWith(expect.objectContaining({
        where: { clienteId: 'cliente-1' },
        relations: { estabelecimento: true },
      }));
    });

    it('retorna lista vazia quando o cliente ainda não tem vínculos', async () => {
      const { service, saldoRepository } = montar();
      saldoRepository.find.mockResolvedValueOnce([]);

      await expect(service.listarMeusPontos('usuario-cliente')).resolves.toEqual([]);
    });

    it('retorna 404 quando o usuário não tem perfil de cliente', async () => {
      const { service, clienteRepository, saldoRepository } = montar();
      clienteRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.listarMeusPontos('outro-usuario')).rejects.toBeInstanceOf(NotFoundException);
      expect(saldoRepository.find).not.toHaveBeenCalled();
    });
  });

  describe('resgatar', () => {
    function prepararResgate() {
      const { service, manager, dataSource, emailService, clienteRepository } = montar();
      const saldo = {
        clienteId: cliente.id,
        estabelecimentoId: estabelecimento.id,
        pontos: 250,
      } as ClienteEstabelecimento;
      const gestor = {
        id: estabelecimento.gestorId,
        nome: 'Carlos',
        sobrenome: 'Gestor',
        email: 'carlos@example.com',
      } as Usuario;
      manager.findOne
        .mockResolvedValueOnce(premio)
        .mockResolvedValueOnce(estabelecimento)
        .mockResolvedValueOnce(saldo)
        .mockResolvedValueOnce(gestor);
      return { service, manager, dataSource, emailService, clienteRepository, saldo, gestor };
    }

    it('desconta os pontos sob lock e envia comprovantes após o commit', async () => {
      const { service, manager, emailService, saldo, gestor } = prepararResgate();

      await expect(service.resgatar('usuario-cliente', 'premio-1')).resolves.toMatchObject({
        estabelecimento: { id: 'estabelecimento-1', nome: 'Barbearia Central' },
        servico: { id: 'servico-1', nome: 'Corte' },
        desconto: 50,
        pontosGastos: 200,
        saldoRestante: 50,
      });

      expect(manager.findOne).toHaveBeenNthCalledWith(3, ClienteEstabelecimento, {
        where: { clienteId: 'cliente-1', estabelecimentoId: 'estabelecimento-1' },
        lock: { mode: 'pessimistic_write' },
        loadEagerRelations: false,
      });
      expect(manager.save).toHaveBeenCalledWith(ClienteEstabelecimento, { ...saldo, pontos: 50 });
      expect(emailService.enviarComprovanteResgate).toHaveBeenCalledWith(expect.objectContaining({
        destinatarioEmail: 'ana@example.com',
        pontosGastos: 200,
        saldoRestante: 50,
      }));
      expect(emailService.enviarComprovanteResgateGestor).toHaveBeenCalledWith(expect.objectContaining({
        destinatarioEmail: gestor.email,
        clienteNome: 'Ana Silva',
        clienteEmail: 'ana@example.com',
      }));
    });

    it('recusa saldo insuficiente sem salvar nem enviar e-mails', async () => {
      const { service, manager, emailService, saldo } = prepararResgate();
      saldo.pontos = 199;

      await expect(service.resgatar('usuario-cliente', 'premio-1')).rejects.toBeInstanceOf(ConflictException);
      expect(manager.save).not.toHaveBeenCalled();
      expect(emailService.enviarComprovanteResgate).not.toHaveBeenCalled();
      expect(emailService.enviarComprovanteResgateGestor).not.toHaveBeenCalled();
    });

    it('recusa resgate quando a fidelidade está desligada', async () => {
      const { service, manager, emailService } = prepararResgate();
      manager.findOne.mockReset().mockResolvedValueOnce(premio).mockResolvedValueOnce({
        ...estabelecimento,
        fidelidade: false,
      });

      await expect(service.resgatar('usuario-cliente', 'premio-1')).rejects.toBeInstanceOf(ConflictException);
      expect(manager.findOne).toHaveBeenCalledTimes(2);
      expect(manager.save).not.toHaveBeenCalled();
      expect(emailService.enviarComprovanteResgate).not.toHaveBeenCalled();
    });

    it('retorna 404 quando o prêmio não existe', async () => {
      const { service, manager, emailService } = prepararResgate();
      manager.findOne.mockReset().mockResolvedValueOnce(null);

      await expect(service.resgatar('usuario-cliente', 'inexistente')).rejects.toBeInstanceOf(NotFoundException);
      expect(emailService.enviarComprovanteResgate).not.toHaveBeenCalled();
    });

    it('mantém o resgate confirmado mesmo se o envio do e-mail falhar', async () => {
      const { service, emailService } = prepararResgate();
      emailService.enviarComprovanteResgate.mockRejectedValueOnce(new Error('SendGrid indisponível'));

      await expect(service.resgatar('usuario-cliente', 'premio-1')).resolves.toMatchObject({
        saldoRestante: 50,
      });
      expect(emailService.enviarComprovanteResgateGestor).toHaveBeenCalled();
    });

    it('retorna 404 quando o usuário não tem perfil de cliente', async () => {
      const { service, clienteRepository, dataSource } = prepararResgate();
      clienteRepository.findOne.mockResolvedValueOnce(null);

      await expect(service.resgatar('outro-usuario', 'premio-1')).rejects.toBeInstanceOf(NotFoundException);
      expect(dataSource.transaction).not.toHaveBeenCalled();
    });
  });
});
