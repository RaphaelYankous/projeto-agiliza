import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { InjectRepository } from '@nestjs/typeorm';
import { isValidObjectId, Model } from 'mongoose';
import { In, Repository } from 'typeorm';
import { Agendamento } from '../agendamentos/entities/agendamento.entity.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { NotificacoesService } from '../notificacoes/notificacoes.service.js';
import { Profissional } from '../profissionais/entities/profissional.entity.js';
import { Avaliacao, AvaliacaoDocument } from './schemas/avaliacao.schema.js';
import { AvaliacaoVinculo, AvaliacaoVinculoDocument } from './schemas/avaliacao-vinculo.schema.js';

export type AvaliacaoPublica = {
  id: string;
  nota: number;
  comentario: string | null;
  cliente: string;
  servico: string | null;
  profissional: string | null;
  createdAt: Date;
  resposta: string | null;
  respondidaEm: Date | null;
  temFoto: boolean;
};

export type PaginaAvaliacoes = {
  media: number | null;
  total: number;
  distribuicao: Record<1 | 2 | 3 | 4 | 5, number>;
  pagina: number;
  limite: number;
  itens: AvaliacaoPublica[];
};

type AvaliacaoComDatas = Avaliacao & { _id: unknown; createdAt?: Date };

// "Camila Rocha" -> "Camila R." (a lista é pública, então o sobrenome fica abreviado).
export function nomeAbreviado(nome?: string | null, sobrenome?: string | null): string {
  const primeiro = (nome ?? '').trim() || 'Cliente';
  const inicial = (sobrenome ?? '').trim().charAt(0);
  return inicial ? `${primeiro} ${inicial.toUpperCase()}.` : primeiro;
}

@Injectable()
export class AvaliacoesPublicasService {
  constructor(
    @InjectModel(Avaliacao.name) private readonly avaliacaoModel: Model<AvaliacaoDocument>,
    @InjectModel(AvaliacaoVinculo.name)
    private readonly vinculoModel: Model<AvaliacaoVinculoDocument>,
    @InjectRepository(Profissional) private readonly profissionais: Repository<Profissional>,
    @InjectRepository(Estabelecimento) private readonly estabelecimentos: Repository<Estabelecimento>,
    @InjectRepository(Agendamento) private readonly agendamentos: Repository<Agendamento>,
    private readonly notificacoes: NotificacoesService,
  ) {}

  async listarDoEstabelecimento(estabelecimentoId: string, pagina = 1, limite = 10): Promise<PaginaAvaliacoes> {
    if (!(await this.estabelecimentos.existsBy({ id: estabelecimentoId }))) {
      throw new NotFoundException('Estabelecimento não encontrado.');
    }
    const profissionais = await this.profissionais.find({
      where: { estabelecimentoId },
      withDeleted: true,
      loadEagerRelations: false,
      select: { id: true },
    });
    return this.paginar(profissionais.map((item) => item.id), pagina, limite);
  }

  async listarDoProfissional(profissionalId: string, pagina = 1, limite = 10): Promise<PaginaAvaliacoes> {
    if (!(await this.profissionais.exists({ where: { id: profissionalId }, withDeleted: true }))) {
      throw new NotFoundException('Profissional não encontrado.');
    }
    return this.paginar([profissionalId], pagina, limite);
  }

  /** Resposta pública do estabelecimento a uma avaliação (pode ser editada depois). */
  async responder(gestorUsuarioId: string, avaliacaoId: string, resposta: string): Promise<AvaliacaoPublica> {
    if (!isValidObjectId(avaliacaoId)) throw new NotFoundException('Avaliação não encontrada.');
    const avaliacao = await this.avaliacaoModel.findById(avaliacaoId).exec();
    if (!avaliacao) throw new NotFoundException('Avaliação não encontrada.');

    const profissional = await this.profissionais.findOne({
      where: { id: avaliacao.profissionalId },
      withDeleted: true,
      loadEagerRelations: false,
    });
    const estabelecimento = profissional
      ? await this.estabelecimentos.findOne({
          where: { id: profissional.estabelecimentoId },
          select: { id: true, nome: true, gestorId: true },
          loadEagerRelations: false,
        })
      : null;
    if (!estabelecimento || estabelecimento.gestorId !== gestorUsuarioId) {
      throw new ForbiddenException('Você só pode responder avaliações do seu estabelecimento.');
    }

    const texto = resposta.trim();
    const respondidaEm = new Date();
    await this.avaliacaoModel.updateOne({ _id: avaliacaoId }, { resposta: texto, respondidaEm }).exec();

    const agendamento = await this.agendamentos.findOne({
      where: { id: avaliacao.agendamentoId },
      relations: { cliente: true },
      withDeleted: true,
      loadEagerRelations: false,
    });
    await this.notificacoes.criar(
      [agendamento?.cliente?.usuarioId],
      'resposta_avaliacao',
      `${estabelecimento.nome} respondeu sua avaliação`,
      texto.length > 140 ? `${texto.slice(0, 137)}…` : texto,
    );

    const [item] = await this.enriquecer([
      { ...(avaliacao.toObject() as AvaliacaoComDatas), resposta: texto, respondidaEm },
    ]);
    return item;
  }

  private async paginar(profissionalIds: string[], pagina: number, limite: number): Promise<PaginaAvaliacoes> {
    const paginaSegura = Math.max(1, Math.floor(pagina) || 1);
    const limiteSeguro = Math.min(Math.max(1, Math.floor(limite) || 10), 50);
    const vazia: PaginaAvaliacoes = {
      media: null,
      total: 0,
      distribuicao: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      pagina: paginaSegura,
      limite: limiteSeguro,
      itens: [],
    };
    if (profissionalIds.length === 0) return vazia;

    const filtro = { profissionalId: { $in: profissionalIds } };
    const [porNota, documentos] = await Promise.all([
      this.avaliacaoModel
        .aggregate<{ _id: number; total: number }>([
          { $match: filtro },
          { $group: { _id: '$nota', total: { $sum: 1 } } },
        ])
        .exec(),
      this.avaliacaoModel
        .find(filtro)
        .sort({ createdAt: -1 })
        .skip((paginaSegura - 1) * limiteSeguro)
        .limit(limiteSeguro)
        .lean<AvaliacaoComDatas[]>()
        .exec(),
    ]);

    const distribuicao = { ...vazia.distribuicao };
    let total = 0;
    let soma = 0;
    for (const grupo of porNota) {
      const nota = Math.round(grupo._id) as 1 | 2 | 3 | 4 | 5;
      if (nota < 1 || nota > 5) continue;
      distribuicao[nota] += grupo.total;
      total += grupo.total;
      soma += nota * grupo.total;
    }

    return {
      media: total ? Math.round((soma / total) * 10) / 10 : null,
      total,
      distribuicao,
      pagina: paginaSegura,
      limite: limiteSeguro,
      itens: await this.enriquecer(documentos),
    };
  }

  // Junta nome do cliente, serviço e profissional (MySQL) e se a avaliação tem foto (Mongo).
  private async enriquecer(documentos: AvaliacaoComDatas[]): Promise<AvaliacaoPublica[]> {
    if (documentos.length === 0) return [];
    const agendamentoIds = documentos.map((item) => item.agendamentoId);
    const [agendamentos, comFoto] = await Promise.all([
      this.agendamentos.find({
        where: { id: In(agendamentoIds) },
        relations: { cliente: { usuario: true }, servico: true, profissional: { usuario: true } },
        withDeleted: true,
        loadEagerRelations: false,
      }),
      this.vinculoModel
        .find({ agendamentoId: { $in: agendamentoIds }, foto: { $exists: true } }, { agendamentoId: 1 })
        .lean<{ agendamentoId: string }[]>()
        .exec(),
    ]);
    const porId = new Map(agendamentos.map((item) => [item.id, item]));
    const fotos = new Set(comFoto.map((item) => item.agendamentoId));

    return documentos.map((documento) => {
      const agendamento = porId.get(documento.agendamentoId);
      const usuarioCliente = agendamento?.cliente?.usuario;
      const usuarioProfissional = agendamento?.profissional?.usuario;
      return {
        id: String(documento._id),
        nota: documento.nota,
        comentario: documento.comentario ?? null,
        cliente: nomeAbreviado(usuarioCliente?.nome, usuarioCliente?.sobrenome),
        servico: agendamento?.servico?.nome ?? null,
        profissional: usuarioProfissional
          ? `${usuarioProfissional.nome} ${usuarioProfissional.sobrenome}`.trim()
          : null,
        createdAt: documento.createdAt ?? new Date(0),
        resposta: documento.resposta ?? null,
        respondidaEm: documento.respondidaEm ?? null,
        temFoto: fotos.has(documento.agendamentoId),
      };
    });
  }
}
