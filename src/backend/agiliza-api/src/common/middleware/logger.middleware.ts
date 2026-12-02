import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

/**
 * Registra método, caminho, status e duração de cada requisição.
 * Nunca registra corpo nem query string: eles carregam senhas, tokens de
 * redefinição, CPF e outros dados pessoais.
 */
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const inicio = process.hrtime.bigint();
    const caminho = req.originalUrl.split('?')[0];

    res.on('finish', () => {
      const duracaoMs = Number(process.hrtime.bigint() - inicio) / 1e6;
      this.logger.log(`${req.method} ${caminho} ${res.statusCode} ${duracaoMs.toFixed(1)}ms`);
    });

    next();
  }
}
