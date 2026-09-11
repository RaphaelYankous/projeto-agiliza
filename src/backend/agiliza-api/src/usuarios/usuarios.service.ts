import { Injectable } from '@nestjs/common';
import { Usuario } from './entities/usuario.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UsuarioCreateDto } from './dto/usuario-create.dto.js';
import bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario) private usuarioRepository: Repository<Usuario>,
  ) {}

  async findAll(): Promise<Usuario[]> {
    return this.usuarioRepository.find();
  }

  async create(usuario: UsuarioCreateDto): Promise<Usuario> {
    const SALT_ROUNDS = 10;
    const senhaHash = await bcrypt.hash(usuario.senha, SALT_ROUNDS);
    return this.usuarioRepository.save(
      this.usuarioRepository.create({ ...usuario, senha: senhaHash }),
    );
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOneBy({ email });
  }
}
