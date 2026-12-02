import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { Between, DataSource, type EntityManager, In, IsNull, LessThan, MoreThan, Not } from 'typeorm';
import { BloqueioAgenda } from '../agenda/entities/bloqueio-agenda.entity.js';
import { DisponibilidadeProfissional } from '../agenda/entities/disponibilidade-profissional.entity.js';
import { AvaliacoesClienteService } from '../avaliacoes/avaliacoes-cliente.service.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { EmailService } from '../email/email.service.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { Role } from '../usuarios/entities/usuario.entity.js';
import { CreateAgendamentoDto } from './dto/create-agendamento.dto.js';
import { Agendamento, StatusAgendamento } from './entities/agendamento.entity.js';
import { FidelidadeService } from '../fidelidade/fidelidade.service.js';
import { NotificacoesService } from '../notificacoes/notificacoes.service.js';
import { alinhadoAoPasso } from '../agenda/regras-horario.js';
import { profissionalOferece } from '../profissionais/servicos-oferecidos.js';
import { urlFrontend } from '../common/utils/frontend-url.js';

const MS_POR_MINUTO = 60_000;

export type AgendamentoDoClienteResposta = {
  id: string;
  status: StatusAgendamento;
  dataHoraInicio: Date;
  dataHoraFim: Date;
  clienteId: string;
  servico: { id: string; nome: string };
  profissional: { id: string; nome: string; sobrenome: string };
  estabelecimento: { id: string; nome: string; fotoAtualizadaEm: Date | null };
};

export type AgendamentoRecente = {
  estabelecimento: { id: string; nome: string; fotoAtualizadaEm: Date | null };
  servico: { id: string; nome: string; preco: number; duracao: number };
  profissional: { id: string; nome: string };
  ultimaVez: Date;
};

// Lembrete: agendamentos que começam nas próximas 24h e foram marcados com antecedência
// mínima (quem agenda para daqui a 1h não precisa de lembrete).
const JANELA_LEMBRETE_MS = 24 * 60 * MS_POR_MINUTO;
const ANTECEDENCIA_MINIMA_LEMBRETE_MS = 3 * 60 * MS_POR_MINUTO;

export type ResumoMensalEstabelecimento = {
  servicosRealizados: number;
  agendamentos: number;
  faturamentoEstimado: number;
  agendamentosHoje: number;
};

// "09:30:00" -> 570 (minutos desde a meia-noite)
function horarioParaMinutos(horario: string): number {
  const [horas, minutos] = horario.split(':').map(Number);
  return horas * 60 + minutos;
}

function minutosDoDia(data: Date): number {
  return data.getHours() * 60 + data.getMinutes();
}

// Date -> "2030-10-21" (dia no horário local, o mesmo formato da coluna date dos bloqueios)
function dataLocal(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function diaEmBrasilia(data = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(data);
}

// 00:00:00 do dia atual no fuso de Brasília (America/Sao_Paulo, UTC-03:00).
function inicioDoDiaEmBrasilia(data = new Date()): Date {
  return new Date(`${diaEmBrasilia(data)}T00:00:00-03:00`);
}

// 23:59:59.999 do dia da data informada no fuso de Brasília (America/Sao_Paulo, UTC-03:00).
function fimDoDiaEmBrasilia(data: Date): Date {
  return new Date(`${diaEmBrasilia(data)}T23:59:59.999-03:00`);
}

@Injectable()
export class AgendamentosService {
  private readonly logger = new Logger(AgendamentosService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly emailService: EmailService,
    private readonly fidelidadeService: FidelidadeService,
    private readonly notificacoesService: NotificacoesService,
    private readonly avaliacoesClienteService: AvaliacoesClienteService,
    @Optional() private readonly configService?: ConfigService,
  ) {}

  // Lista os agendamentos do cliente do token, do mais recente ao mais antigo.
  // O cliente é sempre achado pelo usuário do token, nunca por um ID vindo da URL.
  async listarDoCliente(usuarioId: string): Promise<AgendamentoDoClienteResposta[]> {
    const manager = this.dataSource.manager;

    const cliente = await manager.findOne(Cliente, {
      where: { usuarioId },
      loadEagerRelations: false,
    });
    if (!cliente) {
      throw new NotFoundException('Cliente não encontrado.');
    }

    // withDeleted: o histórico mantém o profissional que já foi excluído.
    // select: não carrega as fotos (blob) do profissional nem os campos que a tela não usa.
    const agendamentos = await manager.find(Agendamento, {
      where: { clienteId: cliente.id },
      relations: { servico: true, profissional: { usuario: true } },
      select: {
        id: true,
        status: true,
        dataHoraInicio: true,
        dataHoraFim: true,
        clienteId: true,
        servico: { id: true, nome: true },
        profissional: {
          id: true,
          estabelecimentoId: true,
          usuario: { id: true, nome: true, sobrenome: true },
        },
      },
      withDeleted: true,
      loadEagerRelations: false,
      order: { dataHoraInicio: 'DESC' },
    });
    if (agendamentos.length === 0) return [];

    // O profissional só guarda o ID do estabelecimento, então o nome vem de uma segunda consulta.
    const estabelecimentoIds = [
      ...new Set(agendamentos.map((agendamento) => agendamento.profissional.estabelecimentoId)),
    ];
    const estabelecimentos = await manager.find(Estabelecimento, {
      where: { id: In(estabelecimentoIds) },
      select: { id: true, nome: true, fotoAtualizadaEm: true },
      loadEagerRelations: false,
    });
    const porId = new Map(
      estabelecimentos.map((estabelecimento) => [estabelecimento.id, estabelecimento]),
    );

    return agendamentos.map((agendamento) => {
      const { servico, profissional } = agendamento;
      const estabelecimento = porId.get(profissional.estabelecimentoId);
      return {
        id: agendamento.id,
        status: agendamento.status,
        dataHoraInicio: agendamento.dataHoraInicio,
        dataHoraFim: agendamento.dataHoraFim,
        clienteId: agendamento.clienteId,
        servico: { id: servico.id, nome: servico.nome },
        profissional: {
          id: profissional.id,
          nome: profissional.usuario.nome,
          sobrenome: profissional.usuario.sobrenome,
        },
        estabelecimento: {
          id: profissional.estabelecimentoId,
          nome: estabelecimento?.nome ?? 'Estabelecimento indisponível',
          fotoAtualizadaEm: estabelecimento?.fotoAtualizadaEm ?? null,
        },
      };
    });
  }

  // Resumo do mês para o painel do gestor: serviços concluídos, agendamentos
  // ativos (sem cancelados), faturamento estimado (soma dos preços dos serviços
  // dos agendamentos ativos) e agendamentos de hoje.
  // Combinações serviço + profissional já concluídas pelo cliente, para "agendar de novo".
  async listarRecentesDoCliente(usuarioId: string, limite = 6): Promise<AgendamentoRecente[]> {
    const manager = this.dataSource.manager;
    const cliente = await manager.findOne(Cliente, { where: { usuarioId }, loadEagerRelations: false });
    if (!cliente) throw new NotFoundException('Cliente não encontrado.');

    const concluidos = await manager.find(Agendamento, {
      where: { clienteId: cliente.id, status: StatusAgendamento.CONCLUIDO },
      relations: { servico: true, profissional: { usuario: true } },
      select: {
        id: true,
        dataHoraInicio: true,
        servico: { id: true, nome: true, preco: true, duracao: true },
        profissional: { id: true, estabelecimentoId: true, usuario: { id: true, nome: true, sobrenome: true } },
      },
      loadEagerRelations: false,
      order: { dataHoraInicio: 'DESC' },
      take: 50,
    });

    const vistos = new Set<string>();
    const unicos = concluidos.filter((agendamento) => {
      // Profissional removido (soft delete) não aparece: não dá para agendar com ele.
      if (!agendamento.profissional || !agendamento.servico) return false;
      const chave = `${agendamento.servico.id}:${agendamento.profissional.id}`;
      if (vistos.has(chave)) return false;
      vistos.add(chave);
      return true;
    }).slice(0, limite);
    if (unicos.length === 0) return [];

    const estabelecimentos = await manager.find(Estabelecimento, {
      where: { id: In([...new Set(unicos.map((item) => item.profissional.estabelecimentoId))]) },
      select: { id: true, nome: true, fotoAtualizadaEm: true },
      loadEagerRelations: false,
    });
    const porId = new Map(estabelecimentos.map((item) => [item.id, item]));

    return unicos.flatMap((agendamento) => {
      const estabelecimento = porId.get(agendamento.profissional.estabelecimentoId);
      if (!estabelecimento) return [];
      const { usuario } = agendamento.profissional;
      return [{
        estabelecimento: {
          id: estabelecimento.id,
          nome: estabelecimento.nome,
          fotoAtualizadaEm: estabelecimento.fotoAtualizadaEm ?? null,
        },
        servico: {
          id: agendamento.servico.id,
          nome: agendamento.servico.nome,
          preco: agendamento.servico.preco,
          duracao: agendamento.servico.duracao,
        },
        profissional: { id: agendamento.profissional.id, nome: `${usuario.nome} ${usuario.sobrenome}`.trim() },
        ultimaVez: agendamento.dataHoraInicio,
      }];
    });
  }

  async resumoMensalDoEstabelecimento(
    gestorId: string,
    estabelecimentoId: string,
  ): Promise<ResumoMensalEstabelecimento> {
    const manager = this.dataSource.manager;

    const estabelecimento = await manager.findOne(Estabelecimento, {
      where: { id: estabelecimentoId },
      loadEagerRelations: false,
    });
    if (!estabelecimento) {
      throw new NotFoundException('Estabelecimento não encontrado.');
    }
    if (estabelecimento.gestorId !== gestorId) {
      throw new ForbiddenException('Você só pode consultar os seus estabelecimentos.');
    }

    const agora = new Date();
    const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const fimMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 1);
    const inicioHoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    const fimHoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);

    const doEstabelecimento = () =>
      manager
        .createQueryBuilder(Agendamento, 'agendamento')
        .innerJoin('agendamento.profissional', 'profissional')
        .where('profissional.estabelecimentoId = :estabelecimentoId', { estabelecimentoId });

    const agendamentosDoMes = await doEstabelecimento()
      .leftJoinAndSelect('agendamento.servico', 'servico')
      .andWhere(
        'agendamento.dataHoraInicio >= :inicioMes AND agendamento.dataHoraInicio < :fimMes',
        { inicioMes, fimMes },
      )
      .getMany();

    const agendamentosHoje = await doEstabelecimento()
      .andWhere(
        'agendamento.dataHoraInicio >= :inicioHoje AND agendamento.dataHoraInicio < :fimHoje',
        { inicioHoje, fimHoje },
      )
      .andWhere('agendamento.status != :cancelado', { cancelado: StatusAgendamento.CANCELADO })
      .getCount();

    const ativos = agendamentosDoMes.filter(
      (agendamento) => agendamento.status !== StatusAgendamento.CANCELADO,
    );

    return {
      servicosRealizados: agendamentosDoMes.filter(
        (agendamento) => agendamento.status === StatusAgendamento.CONCLUIDO,
      ).length,
      agendamentos: ativos.length,
      faturamentoEstimado: ativos.reduce(
        (total, agendamento) => total + (agendamento.servico?.preco ?? 0),
        0,
      ),
      agendamentosHoje,
    };
  }

  private async verificarVinculo(
    manager: EntityManager,
    agendamento: Agendamento,
    usuarioId: string,
    role: Role,
  ): Promise<void> {
    if (role === Role.CLIENTE) {
      const cliente = await manager.findOne(Cliente, {
        where: { usuarioId },
        loadEagerRelations: false,
      });
      if (!cliente) {
        throw new NotFoundException('Cliente não encontrado.');
      }
      if (agendamento.clienteId !== cliente.id) {
        throw new ForbiddenException('Você só pode cancelar os seus próprios agendamentos.');
      }
      return;
    }

    const profissional = await manager.findOne(Profissional, {
      where: { id: agendamento.profissionalId },
      withDeleted: true,
      loadEagerRelations: false,
    });
    if (!profissional) {
      throw new ForbiddenException('Você não tem permissão para alterar este agendamento.');
    }

    if (role === Role.PROFISSIONAL) {
      if (profissional.usuarioId !== usuarioId) {
        throw new ForbiddenException('Você não tem permissão para alterar este agendamento.');
      }
      return;
    }

    if (role === Role.GESTOR) {
      const estabelecimento = await manager.findOne(Estabelecimento, {
        where: { id: profissional.estabelecimentoId },
        loadEagerRelations: false,
      });
      if (!estabelecimento || estabelecimento.gestorId !== usuarioId) {
        throw new ForbiddenException('Você não tem permissão para alterar este agendamento.');
      }
      return;
    }

    throw new ForbiddenException('Você não tem permissão para alterar este agendamento.');
  }

  // Só muda o status para cancelado; o horário volta a ficar livre.
  async cancel(usuarioId: string, role: Role, id: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction('READ COMMITTED');
    let agendamentoCancelado: Agendamento;

    try {
      const manager = queryRunner.manager;

      // Trava o agendamento para evitar cancelamento duplo.
      const agendamento = await manager.findOne(Agendamento, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
        loadEagerRelations: false,
      });
      if (!agendamento) {
        throw new NotFoundException(`Agendamento com ID ${id} não encontrado.`);
      }

      await this.verificarVinculo(manager, agendamento, usuarioId, role);

      if (agendamento.status === StatusAgendamento.CANCELADO) {
        throw new ConflictException('O agendamento já foi cancelado.');
      }
      if (agendamento.status === StatusAgendamento.CONCLUIDO) {
        throw new ConflictException('Não é possível cancelar um agendamento concluído.');
      }
      if (agendamento.status === StatusAgendamento.NAO_COMPARECEU) {
        throw new ConflictException(
          'Não é possível cancelar um agendamento marcado como não compareceu.',
        );
      }
      if (agendamento.dataHoraInicio.getTime() <= Date.now()) {
        throw new ConflictException('Não é possível cancelar um atendimento que já começou.');
      }

      agendamento.status = StatusAgendamento.CANCELADO;
      await manager.save(agendamento);

      await queryRunner.commitTransaction();
      agendamentoCancelado = agendamento;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }

    // E-mail e notificação só depois do commit.
    const tipoEmail = role === Role.CLIENTE ? 'cancelado' : 'cancelado_estabelecimento';
    await this.notificar(tipoEmail, agendamentoCancelado);
    await this.registrarNotificacao(id, 'agendamento_cancelado');
  }

  // Marca o agendamento como NAO_COMPARECEU (definitivo) do início até 23:59 do mesmo dia (Brasília).
  async marcarNaoCompareceu(usuarioId: string, role: Role, id: string): Promise<void> {
    if (role !== Role.PROFISSIONAL && role !== Role.GESTOR) {
      throw new ForbiddenException('Você não tem permissão para marcar não compareceu.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction('READ COMMITTED');

    try {
      const manager = queryRunner.manager;

      const agendamento = await manager.findOne(Agendamento, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
        loadEagerRelations: false,
      });
      if (!agendamento) {
        throw new NotFoundException(`Agendamento com ID ${id} não encontrado.`);
      }

      await this.verificarVinculo(manager, agendamento, usuarioId, role);

      if (agendamento.status === StatusAgendamento.NAO_COMPARECEU) {
        throw new ConflictException('O agendamento já foi marcado como não compareceu.');
      }
      if (agendamento.status === StatusAgendamento.CANCELADO) {
        throw new ConflictException(
          'Não é possível marcar não compareceu em um agendamento cancelado.',
        );
      }

      const agora = Date.now();
      if (agora < agendamento.dataHoraInicio.getTime()) {
        throw new ConflictException(
          'Só é possível marcar não compareceu a partir do início do atendimento.',
        );
      }
      if (agora > fimDoDiaEmBrasilia(agendamento.dataHoraInicio).getTime()) {
        throw new ConflictException(
          'O prazo para marcar não compareceu encerrou às 23:59 do dia do atendimento.',
        );
      }

      agendamento.status = StatusAgendamento.NAO_COMPARECEU;
      await manager.save(agendamento);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }

    // Exclusão no MongoDB só depois do commit no MySQL; falha vai apenas para o log.
    await this.removerAvaliacaoDoAgendamento(id);
  }

  private async removerAvaliacaoDoAgendamento(agendamentoId: string): Promise<void> {
    try {
      await this.avaliacoesClienteService.removerPorAgendamento(agendamentoId);
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : String(erro);
      this.logger.error(
        `Não foi possível remover a avaliação do agendamento ${agendamentoId}: ${motivo}`,
      );
    }
  }

  private async registrarNotificacao(
    agendamentoId: string,
    tipo: 'agendamento_criado' | 'agendamento_cancelado',
  ): Promise<void> {
    try {
      await this.notificacoesService.criarParaAgendamento(agendamentoId, tipo);
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : String(erro);
      this.logger.error(`Não foi possível registrar a notificação ${tipo}: ${motivo}`);
    }
  }

  // Erro no e-mail só vai para o log, não afeta o agendamento.
  private async notificar(
    tipo: 'criado' | 'cancelado' | 'cancelado_estabelecimento' | 'lembrete',
    agendamento: Agendamento,
  ): Promise<void> {
    try {
      const manager = this.dataSource.manager;
      const [clienteComUsuario, profissional, servico] = await Promise.all([
        manager.findOneOrFail(Cliente, { where: { id: agendamento.clienteId } }),
        manager.findOneOrFail(Profissional, {
          where: { id: agendamento.profissionalId },
          withDeleted: true,
        }),
        manager.findOneOrFail(Servico, { where: { id: agendamento.servicoId } }),
      ]);
      const estabelecimento = await manager.findOneOrFail(Estabelecimento, {
        where: { id: profissional.estabelecimentoId },
      });

      const { usuario } = clienteComUsuario;
      const dados = {
        destinatarioEmail: usuario.email,
        destinatarioNome: usuario.nome,
        servicoNome: servico.nome,
        profissionalNome: profissional.usuario.nome,
        estabelecimentoNome: estabelecimento.nome,
        dataHoraInicio: agendamento.dataHoraInicio,
      };
      if (tipo === 'lembrete') {
        const quando = new Intl.DateTimeFormat('pt-BR', {
          weekday: 'long',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'America/Sao_Paulo',
        }).format(agendamento.dataHoraInicio);
        await this.notificacoesService.criar(
          [usuario.id ?? clienteComUsuario.usuarioId],
          'lembrete',
          'Lembrete do seu horário',
          `${servico.nome} com ${profissional.usuario.nome} em ${estabelecimento.nome}, ${quando}.`,
        );
        await this.emailService.enviarLembreteAgendamento(dados);
      } else if (tipo === 'criado') {
        await this.emailService.enviarAgendamentoCriado(dados);
      } else if (tipo === 'cancelado_estabelecimento') {
        await this.emailService.enviarAgendamentoCanceladoPeloEstabelecimento({
          ...dados,
          estabelecimentoTelefone: estabelecimento.telefone,
          estabelecimentoEmail: estabelecimento.email,
        });
      } else {
        await this.emailService.enviarAgendamentoCancelado(dados);
      }
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : String(erro);
      this.logger.error(`Não foi possível enviar o e-mail de agendamento ${tipo}: ${motivo}`);
    }
  }

  async create(usuarioId: string, dto: CreateAgendamentoDto): Promise<Agendamento> {
    const inicio = new Date(dto.dataHoraInicio);

    if (inicio.getTime() <= Date.now()) {
      throw new BadRequestException('O horário do agendamento deve estar no futuro.');
    }

    if (!alinhadoAoPasso(minutosDoDia(inicio)) || inicio.getSeconds() || inicio.getMilliseconds()) {
      throw new BadRequestException('O horário precisa começar em hora cheia ou meia hora.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    // READ COMMITTED para enxergar agendamentos já confirmados por outros clientes.
    await queryRunner.startTransaction('READ COMMITTED');
    let salvo: Agendamento;

    try {
      const manager = queryRunner.manager;

      // Trava o profissional para dois clientes não reservarem o mesmo horário.
      const profissional = await manager.findOne(Profissional, {
        where: { id: dto.profissionalId },
        lock: { mode: 'pessimistic_write' },
        loadEagerRelations: false,
      });
      if (!profissional) {
        throw new NotFoundException(`Profissional com ID ${dto.profissionalId} não encontrado.`);
      }

      const cliente = await manager.findOne(Cliente, {
        where: { usuarioId },
        loadEagerRelations: false,
      });
      if (!cliente) {
        throw new NotFoundException('Cliente não encontrado.');
      }

      const servico = await manager.findOne(Servico, { where: { id: dto.servicoId } });
      if (!servico) {
        throw new NotFoundException(`Serviço com ID ${dto.servicoId} não encontrado.`);
      }

      if (servico.estabelecimentoId !== profissional.estabelecimentoId) {
        throw new BadRequestException(
          'O serviço e o profissional precisam ser do mesmo estabelecimento.',
        );
      }

      const servicosDoProfissional = await manager.findOne(Profissional, {
        where: { id: profissional.id },
        relations: { servicos: true },
        loadEagerRelations: false,
      });
      if (!profissionalOferece(servicosDoProfissional?.servicos, servico.id)) {
        throw new BadRequestException('Este profissional não realiza o serviço escolhido.');
      }

      const estabelecimento = await manager.findOneOrFail(Estabelecimento, {
        where: { id: profissional.estabelecimentoId },
      });

      const fim = new Date(inicio.getTime() + servico.duracao * MS_POR_MINUTO);

      const mesmoDia = inicio.toDateString() === fim.toDateString();
      const cabeNoExpediente =
        mesmoDia &&
        minutosDoDia(inicio) >= horarioParaMinutos(estabelecimento.horarioAbertura) &&
        minutosDoDia(fim) <= horarioParaMinutos(estabelecimento.horarioFechamento);
      if (!cabeNoExpediente) {
        throw new BadRequestException(
          'O atendimento precisa caber no horário de funcionamento do estabelecimento.',
        );
      }

      // Confere disponibilidade e bloqueios do profissional.
      const inicioMin = minutosDoDia(inicio);
      const fimMin = minutosDoDia(fim);

      const disponibilidades = await manager.find(DisponibilidadeProfissional, {
        where: { profissionalId: profissional.id, diaSemana: inicio.getDay(), ativo: true },
      });
      const dentroDaDisponibilidade = disponibilidades.some(
        (d) =>
          inicioMin >= horarioParaMinutos(d.horaInicio) && fimMin <= horarioParaMinutos(d.horaFim),
      );
      if (!dentroDaDisponibilidade) {
        throw new BadRequestException(
          'O profissional não atende neste horário. Escolha um horário dentro da agenda dele.',
        );
      }

      const bloqueios = await manager.find(BloqueioAgenda, {
        where: { profissionalId: profissional.id, data: dataLocal(inicio) },
      });
      // Bloqueio sem horário vale o dia todo.
      const bloqueado = bloqueios.some(
        (b) =>
          !b.horaInicio ||
          !b.horaFim ||
          (inicioMin < horarioParaMinutos(b.horaFim) && fimMin > horarioParaMinutos(b.horaInicio)),
      );
      if (bloqueado) {
        throw new BadRequestException('O profissional está com a agenda bloqueada neste horário.');
      }

      // Agendamento cancelado não bloqueia o horário.
      const horarioOcupado = await manager.exists(Agendamento, {
        where: {
          profissionalId: profissional.id,
          status: Not(StatusAgendamento.CANCELADO),
          dataHoraInicio: LessThan(fim),
          dataHoraFim: MoreThan(inicio),
        },
      });
      if (horarioOcupado) {
        throw new ConflictException('O horário selecionado não está mais disponível.');
      }

      const agendamento = manager.create(Agendamento, {
        clienteId: cliente.id,
        profissionalId: profissional.id,
        servicoId: servico.id,
        status: StatusAgendamento.PENDENTE,
        dataHoraInicio: inicio,
        dataHoraFim: fim,
      });
      salvo = await manager.save(agendamento);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }

    // E-mail só depois do commit.
    await this.notificar('criado', salvo);
    await this.registrarNotificacao(salvo.id, 'agendamento_criado');
    return salvo;
  }

  // Conclui automaticamente os agendamentos pendentes cujo horário de término já passou,
  // rodando de 30 em 30 minutos entre 08h e 01h (horário de Brasília).
  // Não credita pontos nem envia e-mail (isso ocorre na rotina do fim do dia).
  // Envia lembrete (e-mail + notificação) dos agendamentos das próximas 24h.
  @Cron('*/15 * * * *', { timeZone: 'America/Sao_Paulo' })
  async enviarLembretes(agora = new Date()): Promise<number> {
    const manager = this.dataSource.manager;
    const candidatos = await manager.find(Agendamento, {
      where: {
        status: StatusAgendamento.PENDENTE,
        lembreteEnviadoEm: IsNull(),
        dataHoraInicio: Between(agora, new Date(agora.getTime() + JANELA_LEMBRETE_MS)),
      },
      loadEagerRelations: false,
    });

    let enviados = 0;
    for (const agendamento of candidatos) {
      const antecedencia = agendamento.dataHoraInicio.getTime() - agendamento.createdAt.getTime();
      // Marca primeiro: se outra instância rodar junto, só uma "ganha" o update.
      const marcado = await manager.update(
        Agendamento,
        { id: agendamento.id, lembreteEnviadoEm: IsNull() },
        { lembreteEnviadoEm: agora },
      );
      if (!marcado.affected || antecedencia < ANTECEDENCIA_MINIMA_LEMBRETE_MS) continue;
      await this.notificar('lembrete', agendamento);
      enviados += 1;
    }
    return enviados;
  }

  @Cron('*/30 0-1,8-23 * * *', { timeZone: 'America/Sao_Paulo' })
  async concluirAgendamentosVencidos(): Promise<void> {
    await this.dataSource.manager.update(
      Agendamento,
      {
        status: StatusAgendamento.PENDENTE,
        dataHoraFim: LessThan(new Date()),
      },
      { status: StatusAgendamento.CONCLUIDO },
    );
  }

  // Logo após a meia-noite (horário de Brasília), processa os agendamentos concluídos
  // dos dias anteriores que ainda não tiveram os pontos processados.
  @Cron('0 0 * * *', { timeZone: 'America/Sao_Paulo' })
  async processarConcluidosDoFimDoDia(): Promise<void> {
    await this.concluirAgendamentosVencidos();

    const agora = new Date();
    const inicioDoDia = inicioDoDiaEmBrasilia(agora);

    const pendentes = await this.dataSource.manager.find(Agendamento, {
      where: {
        status: StatusAgendamento.CONCLUIDO,
        pontosProcessadosEm: IsNull(),
        dataHoraFim: LessThan(inicioDoDia),
      },
      select: { id: true },
      loadEagerRelations: false,
    });

    for (const item of pendentes) {
      try {
        await this.processarAgendamentoConcluido(item.id, agora);
      } catch (erro) {
        const motivo = erro instanceof Error ? erro.message : String(erro);
        this.logger.error(
          `Não foi possível processar o agendamento ${item.id} no fim do dia: ${motivo}`,
        );
      }
    }
  }

  private async processarAgendamentoConcluido(id: string, processadoEm: Date): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction('READ COMMITTED');

    let dadosParaEmail: {
      agendamento: Agendamento;
      estabelecimento: Estabelecimento;
      pontosGanhos?: number;
      saldoPontos?: number;
    } | null = null;

    try {
      const manager = queryRunner.manager;
      const agendamento = await manager.findOne(Agendamento, {
        where: { id },
        relations: { profissional: true, servico: true },
        lock: { mode: 'pessimistic_write' },
      });

      if (
        !agendamento ||
        agendamento.status !== StatusAgendamento.CONCLUIDO ||
        agendamento.pontosProcessadosEm !== null
      ) {
        await queryRunner.rollbackTransaction();
        return;
      }

      const estabelecimento = await manager.findOne(Estabelecimento, {
        where: { id: agendamento.profissional.estabelecimentoId },
      });
      if (!estabelecimento) {
        throw new NotFoundException('Estabelecimento do agendamento não encontrado.');
      }

      let pontosGanhos: number | undefined;
      let saldoPontos: number | undefined;

      if (estabelecimento.fidelidade && agendamento.servico.pontoFidelidade > 0) {
        pontosGanhos = agendamento.servico.pontoFidelidade;
        const vinculo = await this.fidelidadeService.creditarPontosNaTransacao(
          manager,
          agendamento.clienteId,
          estabelecimento.id,
          pontosGanhos,
        );
        saldoPontos = vinculo.pontos;
      }

      agendamento.pontosProcessadosEm = processadoEm;
      await manager.save(Agendamento, agendamento);

      await queryRunner.commitTransaction();
      dadosParaEmail = { agendamento, estabelecimento, pontosGanhos, saldoPontos };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }

    if (dadosParaEmail) {
      await this.notificarConcluido(dadosParaEmail);
    }
  }

  private async notificarConcluido(dados: {
    agendamento: Agendamento;
    estabelecimento: Estabelecimento;
    pontosGanhos?: number;
    saldoPontos?: number;
  }): Promise<void> {
    try {
      const { agendamento, estabelecimento, pontosGanhos, saldoPontos } = dados;
      const clienteComUsuario = await this.dataSource.manager.findOneOrFail(Cliente, {
        where: { id: agendamento.clienteId },
      });
      const linkAvaliacao = `${urlFrontend(this.configService)}/cliente/agendamentos/${agendamento.id}/avaliar`;

      await this.emailService.enviarAgendamentoConcluido({
        destinatarioEmail: clienteComUsuario.usuario.email,
        destinatarioNome: clienteComUsuario.usuario.nome,
        servicoNome: agendamento.servico.nome,
        estabelecimentoNome: estabelecimento.nome,
        dataHoraInicio: agendamento.dataHoraInicio,
        linkAvaliacao,
        pontosGanhos,
        saldoPontos,
      });
    } catch (erro) {
      const motivo = erro instanceof Error ? erro.message : String(erro);
      this.logger.error(`Não foi possível enviar o e-mail de agendamento concluído: ${motivo}`);
    }
  }
}
