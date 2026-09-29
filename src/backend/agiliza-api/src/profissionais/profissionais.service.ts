import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Profissional } from './entities/profissional.entity.js';
import { CreateProfissionalDto } from './dto/create-profissional.dto.js';
import { UpdateProfissionalDto } from './dto/update-profissional.dto.js';

@Injectable()
export class ProfissionaisService {
  constructor(
    @InjectRepository(Profissional)
    private readonly profissionalRepository: Repository<Profissional>,
  ) {}

  async create(
    createProfissionalDto: CreateProfissionalDto,
  ): Promise<Profissional> {
    const profissional = this.profissionalRepository.create(
      createProfissionalDto,
    );

    return this.profissionalRepository.save(profissional);
  }

  async findAllByEstabelecimento(
    estabelecimentoId: string,
  ): Promise<Profissional[]> {
    return this.profissionalRepository.find({
      where: { estabelecimentoId },
    });
  }

  async findOne(id: string): Promise<Profissional> {
    const profissional = await this.profissionalRepository.findOne({
      where: { id },
    });

    if (!profissional) {
      throw new NotFoundException(
        `Profissional com ID ${id} não encontrado.`,
      );
    }

    return profissional;
  }

  async update(
    id: string,
    updateProfissionalDto: UpdateProfissionalDto,
  ): Promise<Profissional> {
    const profissional = await this.findOne(id);

    const profissionalAtualizado = Object.assign(
      profissional,
      updateProfissionalDto,
    );

    return this.profissionalRepository.save(
      profissionalAtualizado,
    );
  }

  async remove(id: string): Promise<void> {
    const profissional = await this.findOne(id);

    await this.profissionalRepository.remove(profissional);
  }
}