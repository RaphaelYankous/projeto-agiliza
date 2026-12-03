import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DataSource } from 'typeorm';
import { DisponibilidadeProfissional } from '../agenda/entities/disponibilidade-profissional.entity.js';
import { minutosDoDia } from '../agenda/regras-horario.js';
import { Agendamento, StatusAgendamento } from '../agendamentos/entities/agendamento.entity.js';
import { Avaliacao, AvaliacaoDocument } from '../avaliacoes/schemas/avaliacao.schema.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { dataIso, diasDoPeriodo, resolverPeriodo, type Periodo } from './periodo.js';

export type Totais = {
  agendamentos: number;
  concluidos: number;
  faturamento: number;
  faturamentoPrevisto: number;
  ticketMedio: number;
  cancelamentos: number;
  naoComparecimentos: number;
  taxaCancelamento: number;
  notaMedia: number | null;
  totalAvaliacoes: number;
};

export type EstatisticasEstabelecimento = {
  periodo: { de: string; ate: string; dias: number };
  totais: Totais & { clientesNovos: number; clientesRecorrentes: number };
  anterior: Totais;
  serie: { data: string; agendamentos: number; concluidos: number; faturamento: number }[];
  topServicos: { id: string; nome: string; quantidade: number; faturamento: number }[];
  profissionais: {
    id: string;
    nome: string;
    atendimentos: number;
    faturamento: number;
    notaMedia: number | null;
    totalAvaliacoes: number;
  }[];
  status: { pendentes: number; concluidos: number; cancelados: number; naoCompareceu: number };
  mapaCalor: { diaSemana: number; hora: number; quantidade: number }[];
};

export type EstatisticasProfissional = {
  periodo: { de: string; ate: string; dias: number };
  atendimentos: number;
  agendamentos: number;
  faturamento: number;
  notaMedia: number | null;
  totalAvaliacoes: number;
  ocupacao: number | null;
  anterior: { atendimentos: number; agendamentos: number; faturamento: number; notaMedia: number | null; ocupacao: number | null };
  serie: { data: string; agendamentos: number; concluidos: number; faturamento: number }[];
  topServicos: { id: string; nome: string; quantidade: number; faturamento: number }[];
};

type AvaliacaoComData = Pick<Avaliacao, 'nota' | 'profissionalId'> & { createdAt?: Date };

const arredondar = (valor: number, casas = 1) => Math.round(valor * 10 ** casas) / 10 ** casas;

function media(notas: number[]): number | null {
  if (notas.length === 0) return null;
  return arredondar(notas.reduce((soma, nota) => soma + nota, 0) / notas.length);
}

function preco(agendamento: Agendamento): number {
  return agendamento.servico?.preco ?? 0;
}

function totais(agendamentos: Agendamento[], avaliacoes: AvaliacaoComData[]): Totais {
  const ativos = agendamentos.filter((item) => item.status !== StatusAgendamento.CANCELADO);
  const concluidos = agendamentos.filter((item) => item.status === StatusAgendamento.CONCLUIDO);
  const pendentes = agendamentos.filter((item) => item.status === StatusAgendamento.PENDENTE);
  const cancelamentos = agendamentos.length - ativos.length;
  const faturamento = concluidos.reduce((soma, item) => soma + preco(item), 0);
  return {
    agendamentos: ativos.length,
    concluidos: concluidos.length,
    faturamento,
    faturamentoPrevisto: pendentes.reduce((soma, item) => soma + preco(item), 0),
    ticketMedio: concluidos.length ? Math.round(faturamento / concluidos.length) : 0,
    cancelamentos,
    naoComparecimentos: agendamentos.filter((item) => item.status === StatusAgendamento.NAO_COMPARECEU).length,
    taxaCancelamento: agendamentos.length ? arredondar(cancelamentos / agendamentos.length, 3) : 0,
    notaMedia: media(avaliacoes.map((item) => item.nota)),
    totalAvaliacoes: avaliacoes.length,
  };
}

function serieDiaria(agendamentos: Agendamento[], periodo: Periodo) {
  const porDia = new Map(diasDoPeriodo(periodo).map((data) => [data, { data, agendamentos: 0, concluidos: 0, faturamento: 0 }]));
  for (const agendamento of agendamentos) {
    if (agendamento.status === StatusAgendamento.CANCELADO) continue;
    const dia = porDia.get(dataIso(agendamento.dataHoraInicio));
    if (!dia) continue;
    dia.agendamentos += 1;
    if (agendamento.status === StatusAgendamento.CONCLUIDO) {
      dia.concluidos += 1;
      dia.faturamento += preco(agendamento);
    }
  }
  return [...porDia.values()];
}

function rankingServicos(agendamentos: Agendamento[], limite = 6) {
  const porServico = new Map<string, { id: string; nome: string; quantidade: number; faturamento: number }>();
  for (const agendamento of agendamentos) {
    if (agendamento.status === StatusAgendamento.CANCELADO || !agendamento.servico) continue;
    const atual = porServico.get(agendamento.servico.id) ?? {
      id: agendamento.servico.id,
      nome: agendamento.servico.nome,
      quantidade: 0,
      faturamento: 0,
    };
    atual.quantidade += 1;
    if (agendamento.status === StatusAgendamento.CONCLUIDO) atual.faturamento += preco(agendamento);
    porServico.set(atual.id, atual);
  }
  return [...porServico.values()]
    .sort((a, b) => b.quantidade - a.quantidade || b.faturamento - a.faturamento)
    .slice(0, limite);
}

const doPeriodo = (inicio: Date, fim: Date) => (agendamento: Agendamento) =>
  agendamento.dataHoraInicio >= inicio && agendamento.dataHoraInicio < fim;

const avaliacaoDoPeriodo = (inicio: Date, fim: Date) => (avaliacao: AvaliacaoComData) =>
  !!avaliacao.createdAt && avaliacao.createdAt >= inicio && avaliacao.createdAt < fim;

@Injectable()
export class EstatisticasService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectModel(Avaliacao.name) private readonly avaliacaoModel: Model<AvaliacaoDocument>,
  ) {}

  async doEstabelecimento(gestorUsuarioId: string, de?: string, ate?: string): Promise<EstatisticasEstabelecimento> {
    const periodo = resolverPeriodo(de, ate);
    const manager = this.dataSource.manager;
    const estabelecimento = await manager.findOne(Estabelecimento, {
      where: { gestorId: gestorUsuarioId },
      select: { id: true },
      loadEagerRelations: false,
    });
    if (!estabelecimento) throw new NotFoundException('Você ainda não tem um estabelecimento cadastrado.');

    const profissionais = await manager.find(Profissional, {
      where: { estabelecimentoId: estabelecimento.id },
      relations: { usuario: true },
      select: { id: true, deletedAt: true, usuario: { id: true, nome: true, sobrenome: true } },
      withDeleted: true,
      loadEagerRelations: false,
    });
    const agendamentos = await this.agendamentosDoIntervalo(
      'p.estabelecimentoId = :alvo',
      estabelecimento.id,
      periodo.anteriorInicio,
      periodo.fim,
    );
    const avaliacoes = await this.avaliacoesDe(profissionais.map((item) => item.id), periodo.anteriorInicio, periodo.fim);

    const atuais = agendamentos.filter(doPeriodo(periodo.inicio, periodo.fim));
    const anteriores = agendamentos.filter(doPeriodo(periodo.anteriorInicio, periodo.inicio));
    const avaliacoesAtuais = avaliacoes.filter(avaliacaoDoPeriodo(periodo.inicio, periodo.fim));
    const clientes = await this.separarClientes(estabelecimento.id, atuais, periodo.inicio);

    const ranking = profissionais
      .map((profissional) => {
        const deles = atuais.filter(
          (item) => item.profissionalId === profissional.id && item.status === StatusAgendamento.CONCLUIDO,
        );
        const notas = avaliacoesAtuais.filter((item) => item.profissionalId === profissional.id);
        return {
          id: profissional.id,
          nome: `${profissional.usuario?.nome ?? ''} ${profissional.usuario?.sobrenome ?? ''}`.trim() || 'Profissional',
          atendimentos: deles.length,
          faturamento: deles.reduce((soma, item) => soma + preco(item), 0),
          notaMedia: media(notas.map((item) => item.nota)),
          totalAvaliacoes: notas.length,
        };
      })
      .filter((item) => item.atendimentos > 0 || item.totalAvaliacoes > 0 || !this.removido(profissionais, item.id))
      .sort((a, b) => b.faturamento - a.faturamento || b.atendimentos - a.atendimentos);

    const mapa = new Map<string, number>();
    for (const agendamento of atuais) {
      if (agendamento.status === StatusAgendamento.CANCELADO) continue;
      const chave = `${agendamento.dataHoraInicio.getDay()}:${agendamento.dataHoraInicio.getHours()}`;
      mapa.set(chave, (mapa.get(chave) ?? 0) + 1);
    }

    return {
      periodo: { de: periodo.de, ate: periodo.ate, dias: periodo.dias },
      totais: { ...totais(atuais, avaliacoesAtuais), ...clientes },
      anterior: totais(anteriores, avaliacoes.filter(avaliacaoDoPeriodo(periodo.anteriorInicio, periodo.inicio))),
      serie: serieDiaria(atuais, periodo),
      topServicos: rankingServicos(atuais),
      profissionais: ranking,
      status: {
        pendentes: atuais.filter((item) => item.status === StatusAgendamento.PENDENTE).length,
        concluidos: atuais.filter((item) => item.status === StatusAgendamento.CONCLUIDO).length,
        cancelados: atuais.filter((item) => item.status === StatusAgendamento.CANCELADO).length,
        naoCompareceu: atuais.filter((item) => item.status === StatusAgendamento.NAO_COMPARECEU).length,
      },
      mapaCalor: [...mapa.entries()].map(([chave, quantidade]) => {
        const [diaSemana, hora] = chave.split(':').map(Number);
        return { diaSemana, hora, quantidade };
      }),
    };
  }

  async doProfissional(usuarioId: string, de?: string, ate?: string): Promise<EstatisticasProfissional> {
    const periodo = resolverPeriodo(de, ate);
    const manager = this.dataSource.manager;
    const profissional = await manager.findOne(Profissional, {
      where: { usuarioId },
      select: { id: true },
      loadEagerRelations: false,
    });
    if (!profissional) throw new NotFoundException('Profissional não encontrado.');

    const agendamentos = await this.agendamentosDoIntervalo('a.profissionalId = :alvo', profissional.id, periodo.anteriorInicio, periodo.fim);
    const avaliacoes = await this.avaliacoesDe([profissional.id], periodo.anteriorInicio, periodo.fim);
    const disponibilidades = await manager.find(DisponibilidadeProfissional, {
      where: { profissionalId: profissional.id, ativo: true },
      loadEagerRelations: false,
    });

    const atuais = agendamentos.filter(doPeriodo(periodo.inicio, periodo.fim));
    const anteriores = agendamentos.filter(doPeriodo(periodo.anteriorInicio, periodo.inicio));
    const resumo = (lista: Agendamento[], notas: AvaliacaoComData[], inicio: Date) => {
      const t = totais(lista, notas);
      return {
        atendimentos: t.concluidos,
        agendamentos: t.agendamentos,
        faturamento: t.faturamento,
        notaMedia: t.notaMedia,
        ocupacao: this.ocupacao(lista, disponibilidades, { inicio, dias: periodo.dias }),
      };
    };
    const atual = resumo(atuais, avaliacoes.filter(avaliacaoDoPeriodo(periodo.inicio, periodo.fim)), periodo.inicio);

    return {
      periodo: { de: periodo.de, ate: periodo.ate, dias: periodo.dias },
      ...atual,
      totalAvaliacoes: avaliacoes.filter(avaliacaoDoPeriodo(periodo.inicio, periodo.fim)).length,
      anterior: resumo(anteriores, avaliacoes.filter(avaliacaoDoPeriodo(periodo.anteriorInicio, periodo.inicio)), periodo.anteriorInicio),
      serie: serieDiaria(atuais, periodo),
      topServicos: rankingServicos(atuais, 4),
    };
  }

  private removido(profissionais: Profissional[], id: string): boolean {
    return !!profissionais.find((item) => item.id === id)?.deletedAt;
  }

  // Minutos agendados (sem cancelados) sobre os minutos disponíveis pela disponibilidade semanal.
  private ocupacao(
    agendamentos: Agendamento[],
    disponibilidades: DisponibilidadeProfissional[],
    periodo: { inicio: Date; dias: number },
  ): number | null {
    const minutosPorDiaSemana = new Map<number, number>();
    for (const item of disponibilidades) {
      const minutos = minutosDoDia(item.horaFim) - minutosDoDia(item.horaInicio);
      minutosPorDiaSemana.set(item.diaSemana, (minutosPorDiaSemana.get(item.diaSemana) ?? 0) + Math.max(0, minutos));
    }
    let disponiveis = 0;
    for (let indice = 0; indice < periodo.dias; indice += 1) {
      const dia = new Date(periodo.inicio.getFullYear(), periodo.inicio.getMonth(), periodo.inicio.getDate() + indice);
      disponiveis += minutosPorDiaSemana.get(dia.getDay()) ?? 0;
    }
    if (disponiveis === 0) return null;
    const ocupados = agendamentos
      .filter((item) => item.status !== StatusAgendamento.CANCELADO)
      .reduce((soma, item) => soma + (item.dataHoraFim.getTime() - item.dataHoraInicio.getTime()) / 60_000, 0);
    return arredondar(Math.min(1, ocupados / disponiveis), 3);
  }

  private agendamentosDoIntervalo(condicao: string, alvo: string, inicio: Date, fim: Date): Promise<Agendamento[]> {
    return this.dataSource.manager
      .createQueryBuilder(Agendamento, 'a')
      .withDeleted()
      .innerJoin('a.profissional', 'p')
      .leftJoin('a.servico', 's')
      .select([
        'a.id',
        'a.status',
        'a.clienteId',
        'a.profissionalId',
        'a.dataHoraInicio',
        'a.dataHoraFim',
        's.id',
        's.nome',
        's.preco',
      ])
      .where(condicao, { alvo })
      .andWhere('a.dataHoraInicio >= :inicio AND a.dataHoraInicio < :fim', { inicio, fim })
      .getMany();
  }

  private async avaliacoesDe(profissionalIds: string[], inicio: Date, fim: Date): Promise<AvaliacaoComData[]> {
    if (profissionalIds.length === 0) return [];
    try {
      return await this.avaliacaoModel
        .find(
          { profissionalId: { $in: profissionalIds }, createdAt: { $gte: inicio, $lt: fim } },
          { nota: 1, profissionalId: 1, createdAt: 1 },
        )
        .lean<AvaliacaoComData[]>()
        .exec();
    } catch {
      // O painel continua funcionando sem as notas se o MongoDB estiver indisponível.
      return [];
    }
  }

  // Cliente "novo" = primeiro agendamento (não cancelado) no estabelecimento caiu neste período.
  private async separarClientes(
    estabelecimentoId: string,
    atuais: Agendamento[],
    inicio: Date,
  ): Promise<{ clientesNovos: number; clientesRecorrentes: number }> {
    const clientes = [
      ...new Set(atuais.filter((item) => item.status !== StatusAgendamento.CANCELADO).map((item) => item.clienteId)),
    ];
    if (clientes.length === 0) return { clientesNovos: 0, clientesRecorrentes: 0 };
    const antigos = await this.dataSource.manager
      .createQueryBuilder(Agendamento, 'a')
      .withDeleted()
      .innerJoin('a.profissional', 'p')
      .select('a.clienteId', 'clienteId')
      .where('p.estabelecimentoId = :estabelecimentoId', { estabelecimentoId })
      .andWhere('a.clienteId IN (:...clientes)', { clientes })
      .andWhere('a.dataHoraInicio < :inicio', { inicio })
      .andWhere('a.status != :cancelado', { cancelado: StatusAgendamento.CANCELADO })
      .groupBy('a.clienteId')
      .getRawMany<{ clienteId: string }>();
    const recorrentes = new Set(antigos.map((item) => item.clienteId));
    return {
      clientesNovos: clientes.filter((id) => !recorrentes.has(id)).length,
      clientesRecorrentes: clientes.filter((id) => recorrentes.has(id)).length,
    };
  }
}
