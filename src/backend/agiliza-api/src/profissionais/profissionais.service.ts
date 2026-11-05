import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from './entities/profissional.entity.js';
import { CreateProfissionalDto } from './dto/create-profissional.dto.js';
import { UpdateProfissionalDto } from './dto/update-profissional.dto.js';

@Injectable()
export class ProfissionaisService {
  constructor(
    @InjectRepository(Profissional)
    private readonly profissionalRepository: Repository<Profissional>,
    @InjectRepository(Estabelecimento)
    private readonly estabelecimentoRepository: Repository<Estabelecimento>,
  ) {}

  private async validarEstabelecimento(estabelecimentoId: string): Promise<void> {
    const existe = await this.estabelecimentoRepository.existsBy({
      id: estabelecimentoId,
    });

    if (!existe) {
      throw new NotFoundException(
        `Estabelecimento com ID ${estabelecimentoId} não encontrado.`,
      );
    }
  }

  async create(
    createProfissionalDto: CreateProfissionalDto & { estabelecimentoId: string },
  ): Promise<Profissional> {
    // O estabelecimento vem da URL da rota; um id inválido não pode ser gravado.
    await this.validarEstabelecimento(
      createProfissionalDto.estabelecimentoId,
    );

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
  await this.findOne(id);
  if (updateProfissionalDto.estabelecimentoId !== undefined) {
    await this.validarEstabelecimento(
      updateProfissionalDto.estabelecimentoId,
    );
  }
  await this.profissionalRepository.update(
    { id },
    updateProfissionalDto,
  );
  return this.findOne(id);
}

  async remove(id: string): Promise<void> {
    const profissional = await this.findOne(id);

    await this.profissionalRepository.remove(profissional);
  }
}
