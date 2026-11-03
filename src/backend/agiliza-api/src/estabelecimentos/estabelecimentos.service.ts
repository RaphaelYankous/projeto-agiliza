import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estabelecimento } from './entities/estabelecimento.entity.js';
import { CreateEstabelecimentoDto } from './dto/create-estabelecimento.dto.js';
import { UpdateEstabelecimentoDto } from './dto/update-estabelecimento.dto.js';

@Injectable()
export class EstabelecimentosService {
  constructor(
    @InjectRepository(Estabelecimento)
    private readonly estabelecimentoRepository: Repository<Estabelecimento>,
  ) {}

  async create(createDto: CreateEstabelecimentoDto): Promise<Estabelecimento> {
    const estabelecimento = this.estabelecimentoRepository.create(createDto);
    return this.estabelecimentoRepository.save(estabelecimento);
  }

  async findAll(): Promise<Estabelecimento[]> {
    return this.estabelecimentoRepository.find();
  }

  async findOne(id: string): Promise<Estabelecimento> {
    const estabelecimento = await this.estabelecimentoRepository.findOne({
      where: { id },
    });

    if (!estabelecimento) {
      throw new NotFoundException(`Estabelecimento com ID ${id} não encontrado.`);
    }

    return estabelecimento;
  }

  async findByGestorId(gestorId: string): Promise<Estabelecimento[]> {
    return this.estabelecimentoRepository.find({
      where: { gestorId },
    });
  }

  async update(id: string, updateDto: UpdateEstabelecimentoDto): Promise<Estabelecimento> {
    const estabelecimento = await this.findOne(id);
    const estabelecimentoAtualizado = Object.assign(estabelecimento, updateDto);
    return this.estabelecimentoRepository.save(estabelecimentoAtualizado);
  }

  async remove(id: string): Promise<void> {
    const estabelecimento = await this.findOne(id);
    await this.estabelecimentoRepository.remove(estabelecimento);
  }
}
