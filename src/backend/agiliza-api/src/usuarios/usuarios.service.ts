import { ConflictException, Injectable } from '@nestjs/common';
import { Usuario } from './entities/usuario.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UsuarioCreateDto } from './dtos/usuario-create.dto.js';
import { UsuarioResponseDto } from './dtos/usuario-response.dto.js';
import bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(@InjectRepository(Usuario) private usuarioRepository: Repository<Usuario>) {}

  async findAll(): Promise<UsuarioResponseDto[]> {
    return this.usuarioRepository.find();
  }

  async create(usuario: UsuarioCreateDto): Promise<UsuarioResponseDto> {
    const SALT_ROUNDS = 10;
    const senhaHash = await bcrypt.hash(usuario.senha, SALT_ROUNDS);

    try {
      return await this.usuarioRepository.save(
        this.usuarioRepository.create({ ...usuario, senha: senhaHash }),
      );
    } catch (error: any) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Email já cadastrado');
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOneBy({ email });
  }
}
