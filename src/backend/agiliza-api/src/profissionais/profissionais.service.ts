import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { DataSource, In, Repository } from 'typeorm';

import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from './entities/profissional.entity.js';
import { CreateProfissionalDto } from './dto/create-profissional.dto.js';
import { UpdateProfissionalDto } from './dto/update-profissional.dto.js';
import { resumirProfissional, type ProfissionalResumo } from './profissional-resumo.js';
import { Servico } from '../servicos/entities/servico.entity.js';
import { Role, Usuario } from '../usuarios/entities/usuario.entity.js';

const SALT_ROUNDS = 10;

@Injectable()
export class ProfissionaisService {
  constructor(
    private readonly dataSource: DataSource,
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

  private async garantirEstabelecimentoDoGestor(
    estabelecimentoId: string,
    gestorId: string,
  ): Promise<void> {
    const estabelecimento = await this.estabelecimentoRepository.findOneBy({
      id: estabelecimentoId,
    });
    if (!estabelecimento) {
      throw new NotFoundException(
        `Estabelecimento com ID ${estabelecimentoId} não encontrado.`,
      );
    }
    if (estabelecimento.gestorId !== gestorId) {
      throw new ForbiddenException('Este estabelecimento não pertence ao gestor.');
    }
  }

  async create(
    estabelecimentoId: string,
    gestorId: string,
    dto: CreateProfissionalDto,
  ): Promise<Profissional> {
    await this.garantirEstabelecimentoDoGestor(estabelecimentoId, gestorId);

    const { servicoIds, senha, nome, sobrenome, email, cpf, telefone } = dto;
    const dadosPessoa = { nome, sobrenome, email, cpf, telefone };
    const servicos = await this.dataSource.getRepository(Servico).findBy({
      id: In(servicoIds),
      estabelecimentoId,
    });
    if (servicos.length !== servicoIds.length) {
      throw new BadRequestException(
        'Algum serviço informado não pertence ao estabelecimento.',
      );
    }

    const usuarios = this.dataSource.getRepository(Usuario);
    if (await usuarios.existsBy({ email: dadosPessoa.email })) {
      throw new ConflictException('Email já cadastrado.');
    }
    if (await usuarios.existsBy({ cpf: dadosPessoa.cpf })) {
      throw new ConflictException('CPF já cadastrado.');
    }

    let profissionalId: string;
    try {
      profissionalId = await this.dataSource.transaction(async (manager) => {
        const usuario = await manager.save(
          Usuario,
          manager.create(Usuario, {
            ...dadosPessoa,
            senha: await bcrypt.hash(senha, SALT_ROUNDS),
            perfil: Role.PROFISSIONAL,
          }),
        );
        const profissional = await manager.save(
          Profissional,
          manager.create(Profissional, {
            usuarioId: usuario.id,
            estabelecimentoId,
            servicos,
          }),
        );
        return profissional.id;
      });
    } catch (error: any) {
      if (error?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Email ou CPF já cadastrado.');
      }
      throw error;
    }

    return this.profissionalRepository.findOneOrFail({
      where: { id: profissionalId },
      relations: { servicos: true },
    });
  }

  async findAllByEstabelecimento(
    estabelecimentoId: string,
    gestorId: string,
  ): Promise<ProfissionalResumo[]> {
    await this.garantirEstabelecimentoDoGestor(estabelecimentoId, gestorId);
    const profissionais = await this.profissionalRepository.find({
      where: { estabelecimentoId },
      relations: { servicos: true },
      order: { usuario: { nome: 'ASC', sobrenome: 'ASC' } },
    });
    return profissionais.map(resumirProfissional);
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
