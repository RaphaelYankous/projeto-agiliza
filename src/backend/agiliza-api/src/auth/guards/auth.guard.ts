import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { UnauthorizedException } from '../../common/exceptions/unauthorized.exception.js';
import { JwtPayload } from '../types/jwt-payload.js';
import type { AuthRequest } from '../types/jwt-payload.js';
import { resolveAccessPolicy } from '../policies/access-policy.js';
import { UsuariosService } from '../../usuarios/usuarios.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
    private readonly usuariosService: UsuariosService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const policy = resolveAccessPolicy(this.reflector, context);

    if (policy.kind === 'public') {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.resgatarToken(request);

    if (!token) {
      throw new UnauthorizedException();
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException();
    }

    // Um token assinado continua válido até expirar; a versão no banco é o que
    // permite revogá-lo antes disso (troca de senha, conta excluída).
    const versaoAtual = await this.usuariosService.versaoToken(payload.sub);
    if (versaoAtual === null || versaoAtual !== (payload.ver ?? 0)) {
      throw new UnauthorizedException();
    }

    request.user = payload;
    return true;
  }

  private resgatarToken(request: Request | AuthRequest): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
