import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity.js';
import { fotoPerfil } from '../common/utils/foto-perfil.js';

@Injectable()
export class UsuariosService {
  constructor(@InjectRepository(Usuario) private usuarioRepository: Repository<Usuario>) {}

  async fotoDe(usuarioId: string): Promise<{ foto: string | null }> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: usuarioId },
      select: { id: true, fotoPerfil: true },
    });
    return { foto: fotoPerfil(usuario?.fotoPerfil) };
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOneBy({ email });
  }

  /** Versão atual dos tokens do usuário, ou null se ele não existe mais. */
  async versaoToken(usuarioId: string): Promise<number | null> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: usuarioId },
      select: { id: true, tokenVersao: true },
    });
    return usuario ? (usuario.tokenVersao ?? 0) : null;
  }

  /** Grava a nova senha e invalida todos os tokens emitidos até agora. */
  async atualizarSenha(id: string, novaSenhaHash: string): Promise<void> {
    await this.usuarioRepository.update(id, {
      senha: novaSenhaHash,
      tokenVersao: () => 'token_versao + 1',
    });
  }
}
