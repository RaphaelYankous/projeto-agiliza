import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { EmailService } from '../email/email.service.js';
import { fotoPerfil } from '../common/utils/foto-perfil.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { ClienteEstabelecimento } from './entities/cliente-estabelecimento.entity.js';
import { PremioFidelidade } from './entities/premio-fidelidade.entity.js';

export type PontoFidelidadeCliente = {
  id: string;
  nome: string;
  foto: string | null;
  fidelidade: boolean;
  pontos: number;
};

export type ComprovanteResgate = {
  estabelecimento: { id: string; nome: string };
  servico: { id: string; nome: string };
  desconto: number;
  pontosGastos: number;
  dataHora: Date;
  saldoRestante: number;
};

@Injectable()
export class FidelidadeClienteService {
  private readonly logger = new Logger(FidelidadeClienteService.name);

  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(ClienteEstabelecimento)
    private readonly saldoRepository: Repository<ClienteEstabelecimento>,
    private readonly dataSource: DataSource,
    private readonly emailService: EmailService,
  ) {}

  async listarMeusPontos(usuarioId: string): Promise<PontoFidelidadeCliente[]> {
    const cliente = await this.clienteRepository.findOne({ where: { usuarioId } });
    if (!cliente) throw new NotFoundException('Cliente não encontrado.');

    const saldos = await this.saldoRepository.find({
      where: { clienteId: cliente.id },
      relations: { estabelecimento: true },
      select: {
        estabelecimentoId: true,
        pontos: true,
        estabelecimento: {
          id: true,
          nome: true,
          fotoPerfil: true,
          fidelidade: true,
        },
      },
      order: { estabelecimento: { nome: 'ASC' } },
    });

    return saldos.map(({ estabelecimento, pontos }) => ({
      id: estabelecimento.id,
      nome: estabelecimento.nome,
      foto: fotoPerfil(estabelecimento.fotoPerfil),
      fidelidade: estabelecimento.fidelidade,
      pontos,
    }));
  }

  async resgatar(usuarioId: string, premioId: string): Promise<ComprovanteResgate> {
    const cliente = await this.clienteRepository.findOne({ where: { usuarioId } });
    if (!cliente) throw new NotFoundException('Cliente não encontrado.');

    const resultado = await this.dataSource.transaction(async (manager) => {
      const premio = await manager.findOne(PremioFidelidade, {
        where: { id: premioId },
        relations: { servico: true },
        loadEagerRelations: false,
      });
      if (!premio) throw new NotFoundException('Prêmio não encontrado.');

      const estabelecimento = await manager.findOne(Estabelecimento, {
        where: { id: premio.estabelecimentoId },
        loadEagerRelations: false,
      });
      if (!estabelecimento) throw new NotFoundException('Estabelecimento não encontrado.');
      if (!estabelecimento.fidelidade) {
        throw new ConflictException('Este estabelecimento não participa do programa de fidelidade.');
      }

      const saldo = await manager.findOne(ClienteEstabelecimento, {
        where: { clienteId: cliente.id, estabelecimentoId: estabelecimento.id },
        lock: { mode: 'pessimistic_write' },
        loadEagerRelations: false,
      });
      if (!saldo || saldo.pontos < premio.pontosNecessarios) {
        throw new ConflictException('Saldo de pontos insuficiente para resgatar este prêmio.');
      }

      saldo.pontos -= premio.pontosNecessarios;
      await manager.save(ClienteEstabelecimento, saldo);

      const gestor = await manager.findOne(Usuario, {
        where: { id: estabelecimento.gestorId },
        select: { id: true, email: true, nome: true, sobrenome: true },
        loadEagerRelations: false,
      });
      const comprovante: ComprovanteResgate = {
        estabelecimento: { id: estabelecimento.id, nome: estabelecimento.nome },
        servico: { id: premio.servico.id, nome: premio.servico.nome },
        desconto: premio.desconto,
        pontosGastos: premio.pontosNecessarios,
        dataHora: new Date(),
        saldoRestante: saldo.pontos,
      };

      return { comprovante, gestor };
    });

    const dadosEmail = {
      estabelecimentoNome: resultado.comprovante.estabelecimento.nome,
      servicoNome: resultado.comprovante.servico.nome,
      desconto: resultado.comprovante.desconto,
      pontosGastos: resultado.comprovante.pontosGastos,
      dataHora: resultado.comprovante.dataHora,
      saldoRestante: resultado.comprovante.saldoRestante,
    };
    const gestor = resultado.gestor;
    await Promise.all([
      this.enviarEmail('cliente', () => this.emailService.enviarComprovanteResgate({
        ...dadosEmail,
        destinatarioEmail: cliente.usuario.email,
        destinatarioNome: `${cliente.usuario.nome} ${cliente.usuario.sobrenome}`.trim(),
      })),
      ...(gestor
        ? [this.enviarEmail('gestor', () => this.emailService.enviarComprovanteResgateGestor({
          ...dadosEmail,
          destinatarioEmail: gestor.email,
          destinatarioNome: `${gestor.nome} ${gestor.sobrenome}`.trim(),
          clienteNome: `${cliente.usuario.nome} ${cliente.usuario.sobrenome}`.trim(),
          clienteEmail: cliente.usuario.email,
        }))]
        : []),
    ]);

    return resultado.comprovante;
  }

  private async enviarEmail(destinatario: string, enviar: () => Promise<boolean>): Promise<void> {
    try {
      await enviar();
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : String(erro);
      this.logger.error(`Falha ao enviar comprovante de resgate para ${destinatario}: ${motivo}`);
    }
  }
}
