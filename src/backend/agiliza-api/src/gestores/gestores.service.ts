import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { DataSource, Repository } from 'typeorm';
import { AdminCreateDto } from './dtos/admin-create.dto.js';
import { AdminUpdateDto } from './dtos/admin-update.dto.js';
import { Admin } from './entities/admin.entity.js';
import { Role, Usuario } from '../usuarios/entities/usuario.entity.js';

const SALT_ROUNDS = 10;

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(): Promise<Admin[]> {
    return this.adminRepository.find({ relations: { usuario: true } });
  }

  async findOne(id: string): Promise<Admin> {
    const admin = await this.adminRepository.findOne({
      where: { usuarioId: id },
      relations: { usuario: true },
    });

    if (!admin) {
      throw new NotFoundException(`Administrador com ID ${id} não encontrado.`);
    }

    return admin;
  }

  async create(dto: AdminCreateDto): Promise<Admin> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const usuario = await manager.save(
          Usuario,
          manager.create(Usuario, {
            ...dto,
            senha: await bcrypt.hash(dto.senha, SALT_ROUNDS),
            perfil: Role.ADMIN,
          }),
        );

        return manager.save(
          Admin,
          manager.create(Admin, { usuarioId: usuario.id, usuario }),
        );
      });
    } catch (error: any) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Email ou CPF já cadastrado.');
      }

      throw error;
    }
  }

  async update(id: string, dto: AdminUpdateDto): Promise<Admin> {
    const admin = await this.findOne(id);
    const changes: Partial<AdminCreateDto> & { senha?: string } = { ...dto };

    if (dto.senha) {
      changes.senha = await bcrypt.hash(dto.senha, SALT_ROUNDS);
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const usuario = await manager.findOneByOrFail(Usuario, {
          id: admin.usuarioId,
          perfil: Role.ADMIN,
        });
        Object.assign(usuario, changes);
        await manager.save(Usuario, usuario);
        return manager.findOneOrFail(Admin, {
          where: { usuarioId: id },
          relations: { usuario: true },
        });
      });
    } catch (error: any) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Email ou CPF já cadastrado.');
      }

      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const admin = await this.findOne(id);
    await this.usuarioRepository.delete(admin.usuarioId);
  }
}