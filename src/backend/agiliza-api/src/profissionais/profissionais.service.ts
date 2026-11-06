import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { DataSource, In, Not, Repository } from 'typeorm';

import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { Profissional } from './entities/profissional.entity.js';
import { CreateProfissionalDto } from './dto/create-profissional.dto.js';
import { UpdateProfissionalDto } from './dto/update-profissional.dto.js';
import { resumirProfissional, type ProfissionalResumo } from './profissional-resumo.js';
import { detalharProfissional, type ProfissionalDetalhe } from './profissional-detalhe.js';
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

  private async buscarServicosDoEstabelecimento(
    estabelecimentoId: string,
    servicoIds: string[],
  ): Promise<Servico[]> {
    const servicos = await this.dataSource.getRepository(Servico).findBy({
      id: In(servicoIds),
      estabelecimentoId,
    });
    if (servicos.length !== servicoIds.length) {
      throw new BadRequestException(
        'Algum serviço informado não pertence ao estabelecimento.',
      );
    }
    return servicos;
  }

  private async buscarDoEstabelecimento(
    estabelecimentoId: string,
    id: string,
  ): Promise<Profissional> {
    const profissional = await this.profissionalRepository.findOne({
      where: { id, estabelecimentoId },
      relations: { servicos: true },
    });
    if (!profissional) {
      throw new NotFoundException(`Profissional com ID ${id} não encontrado.`);
    }
    return profissional;
  }

  async create(
    estabelecimentoId: string,
    gestorId: string,
    dto: CreateProfissionalDto,
  ): Promise<Profissional> {
    await this.garantirEstabelecimentoDoGestor(estabelecimentoId, gestorId);

    const { servicoIds, senha, nome, sobrenome, email, cpf, telefone } = dto;
    const dadosPessoa = { nome, sobrenome, email, cpf, telefone };
    const servicos = await this.buscarServicosDoEstabelecimento(estabelecimentoId, servicoIds);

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

  async findOne(
    estabelecimentoId: string,
    gestorId: string,
    id: string,
  ): Promise<ProfissionalDetalhe> {
    await this.garantirEstabelecimentoDoGestor(estabelecimentoId, gestorId);
    return detalharProfissional(await this.buscarDoEstabelecimento(estabelecimentoId, id));
  }

  async update(
    estabelecimentoId: string,
    gestorId: string,
    id: string,
    dto: UpdateProfissionalDto,
  ): Promise<ProfissionalDetalhe> {
    await this.garantirEstabelecimentoDoGestor(estabelecimentoId, gestorId);
    const profissional = await this.buscarDoEstabelecimento(estabelecimentoId, id);
    const { servicoIds, nome, sobrenome, email, telefone } = dto;

    if (
      email !== undefined &&
      (await this.dataSource
        .getRepository(Usuario)
        .existsBy({ email, id: Not(profissional.usuarioId) }))
    ) {
      throw new ConflictException('Email já cadastrado.');
    }
    const servicos =
      servicoIds === undefined
        ? undefined
        : await this.buscarServicosDoEstabelecimento(estabelecimentoId, servicoIds);
    const dadosPessoa = Object.fromEntries(
      Object.entries({ nome, sobrenome, email, telefone }).filter(
        ([, valor]) => valor !== undefined,
      ),
    );

    try {
      await this.dataSource.transaction(async (manager) => {
        if (Object.keys(dadosPessoa).length > 0) {
          await manager.update(Usuario, { id: profissional.usuarioId }, dadosPessoa);
        }
        if (servicos) {
          profissional.servicos = servicos;
          await manager.save(Profissional, profissional);
        }
      });
    } catch (error: any) {
      if (error?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Email já cadastrado.');
      }
      throw error;
    }

    return detalharProfissional(await this.buscarDoEstabelecimento(estabelecimentoId, id));
  }

  private async buscar(id: string): Promise<Profissional> {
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

  async remove(id: string): Promise<void> {
    const profissional = await this.buscar(id);

    await this.profissionalRepository.remove(profissional);
  }
}
