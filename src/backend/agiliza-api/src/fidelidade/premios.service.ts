import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type FindOptionsSelect } from 'typeorm';
import { EstabelecimentosService } from '../estabelecimentos/estabelecimentos.service.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { CreatePremioDto } from './dto/create-premio.dto.js';
import { UpdatePremioDto } from './dto/update-premio.dto.js';
import { PremioFidelidade } from './entities/premio-fidelidade.entity.js';

const CAMPOS_DA_RESPOSTA: FindOptionsSelect<PremioFidelidade> = {
  id: true,
  desconto: true,
  pontosNecessarios: true,
  servico: { id: true, nome: true },
};

const MENSAGEM_DESCONTO_REPETIDO = 'Já existe um prêmio com este desconto para este serviço.';

@Injectable()
export class PremiosService {
  constructor(
    @InjectRepository(PremioFidelidade)
    private readonly premioRepository: Repository<PremioFidelidade>,
    @InjectRepository(Servico)
    private readonly servicoRepository: Repository<Servico>,
    private readonly estabelecimentosService: EstabelecimentosService,
  ) {}

  async listar(gestorId: string): Promise<PremioFidelidade[]> {
    const { id } = await this.estabelecimentosService.findMeu(gestorId);
    return this.listarPorEstabelecimento(id);
  }

  async listarDoEstabelecimento(estabelecimentoId: string): Promise<PremioFidelidade[]> {
    const estabelecimento = await this.estabelecimentosService.findOne(estabelecimentoId);
    if (!estabelecimento.fidelidade) {
      throw new NotFoundException('Este estabelecimento não participa do programa de fidelidade.');
    }
    return this.listarPorEstabelecimento(estabelecimento.id);
  }

  async criar(gestorId: string, dto: CreatePremioDto): Promise<PremioFidelidade> {
    const { id: estabelecimentoId } = await this.estabelecimentosService.findMeu(gestorId);
    await this.garantirServicoDoEstabelecimento(dto.servicoId, estabelecimentoId);
    await this.garantirDescontoLivre(estabelecimentoId, dto.servicoId, dto.desconto);

    const premio = this.premioRepository.create({
      servicoId: dto.servicoId,
      desconto: dto.desconto,
      pontosNecessarios: dto.pontosNecessarios,
      estabelecimentoId,
    });
    const salvo = await this.salvar(premio);
    return this.buscarComServico(salvo.id);
  }

  async atualizar(
    gestorId: string,
    id: string,
    dto: UpdatePremioDto,
  ): Promise<PremioFidelidade> {
    const { id: estabelecimentoId } = await this.estabelecimentosService.findMeu(gestorId);
    const premio = await this.premioDoEstabelecimento(id, estabelecimentoId);

    const servicoId = dto.servicoId ?? premio.servicoId;
    const desconto = dto.desconto ?? premio.desconto;
    if (servicoId !== premio.servicoId) {
      await this.garantirServicoDoEstabelecimento(servicoId, estabelecimentoId);
    }
    await this.garantirDescontoLivre(estabelecimentoId, servicoId, desconto, premio.id);

    Object.assign(premio, {
      servicoId,
      desconto,
      pontosNecessarios: dto.pontosNecessarios ?? premio.pontosNecessarios,
    });
    await this.salvar(premio);
    return this.buscarComServico(premio.id);
  }

  async remover(gestorId: string, id: string): Promise<void> {
    const { id: estabelecimentoId } = await this.estabelecimentosService.findMeu(gestorId);
    const premio = await this.premioDoEstabelecimento(id, estabelecimentoId);
    await this.premioRepository.remove(premio);
  }

  private listarPorEstabelecimento(estabelecimentoId: string): Promise<PremioFidelidade[]> {
    return this.premioRepository.find({
      where: { estabelecimentoId },
      relations: { servico: true },
      select: CAMPOS_DA_RESPOSTA,
      order: { pontosNecessarios: 'ASC', servico: { nome: 'ASC' } },
    });
  }

  private async premioDoEstabelecimento(
    id: string,
    estabelecimentoId: string,
  ): Promise<PremioFidelidade> {
    const premio = await this.premioRepository.findOneBy({ id });
    if (!premio) {
      throw new NotFoundException('Prêmio não encontrado.');
    }
    if (premio.estabelecimentoId !== estabelecimentoId) {
      throw new ForbiddenException('Este prêmio não pertence ao seu estabelecimento.');
    }
    return premio;
  }

  private async garantirServicoDoEstabelecimento(
    servicoId: string,
    estabelecimentoId: string,
  ): Promise<void> {
    const existe = await this.servicoRepository.existsBy({ id: servicoId, estabelecimentoId });
    if (!existe) {
      throw new BadRequestException('O serviço informado não pertence ao seu estabelecimento.');
    }
  }

  private async garantirDescontoLivre(
    estabelecimentoId: string,
    servicoId: string,
    desconto: number,
    ignorarId?: string,
  ): Promise<void> {
    const existente = await this.premioRepository.findOneBy({
      estabelecimentoId,
      servicoId,
      desconto,
    });
    if (existente && existente.id !== ignorarId) {
      throw new ConflictException(MENSAGEM_DESCONTO_REPETIDO);
    }
  }

  private async salvar(premio: PremioFidelidade): Promise<PremioFidelidade> {
    try {
      return await this.premioRepository.save(premio);
    } catch (error: any) {
      if (error?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(MENSAGEM_DESCONTO_REPETIDO);
      }
      throw error;
    }
  }

  private async buscarComServico(id: string): Promise<PremioFidelidade> {
    return this.premioRepository.findOneOrFail({
      where: { id },
      relations: { servico: true },
      select: CAMPOS_DA_RESPOSTA,
    });
  }
}
