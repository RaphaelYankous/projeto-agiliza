import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Servico } from './entities/servico.entity.js';
import { Agendamento } from '../agendamentos/entities/agendamento.entity.js';
import { CreateServicoDto } from './dto/create-servico.dto.js';
import { UpdateServicoDto } from './dto/update-servico.dto.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';

@Injectable()
export class ServicosService {
  constructor(
    @InjectRepository(Servico)
    private readonly servicoRepository: Repository<Servico>,
    @InjectRepository(Estabelecimento)
    private readonly estabelecimentoRepository: Repository<Estabelecimento>,
    @InjectRepository(Agendamento)
    private readonly agendamentoRepository: Repository<Agendamento>,
  ) {}

  async create(createServicoDto: CreateServicoDto): Promise<Servico> {
    
    const estabelecimentoExiste = await this.estabelecimentoRepository.existsBy({
      id: createServicoDto.estabelecimentoId,
    });

    if (!estabelecimentoExiste) {
      throw new NotFoundException(`Estabelecimento com ID ${createServicoDto.estabelecimentoId} não encontrado.`);
    }

    const servico = this.servicoRepository.create(createServicoDto);
    return this.servicoRepository.save(servico);
  }

  async findAllByEstabelecimento(estabelecimentoId: string): Promise<Servico[]> {
    return this.servicoRepository.find({
      where: { estabelecimentoId },
    });
  }

  async findOne(id: string): Promise<Servico> {
    const servico = await this.servicoRepository.findOne({
      where: { id },
    });

    if (!servico) {
      throw new NotFoundException(`Serviço com ID ${id} não encontrado.`);
    }

    return servico;
  }

  async update(id: string, updateServicoDto: UpdateServicoDto): Promise<Servico> {
    const servico = await this.findOne(id);
    const servicoAtualizado = Object.assign(servico, updateServicoDto);
    return this.servicoRepository.save(servicoAtualizado);
  }

  async remove(id: string): Promise<void> {
    const servico = await this.findOne(id);
    const temAgendamentos = await this.agendamentoRepository.existsBy({
      servicoId: id,
    });

    if (temAgendamentos) {
      throw new ConflictException(`Não é possível excluir o serviço porque existem agendamentos vinculados a ele.`);
    }

    await this.servicoRepository.remove(servico);
  }
}
