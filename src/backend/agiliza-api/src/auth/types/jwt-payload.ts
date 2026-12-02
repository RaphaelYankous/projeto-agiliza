import { Request } from 'express';
import { Role } from '../../usuarios/entities/usuario.entity.js';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  /** Versão dos tokens do usuário quando este foi emitido. Ausente em tokens antigos (= 0). */
  ver?: number;
}

export type AuthRequest = Request & { user: JwtPayload };
