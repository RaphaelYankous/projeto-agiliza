import { EventEmitter } from 'node:events';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { LoggerMiddleware } from './logger.middleware.js';

describe('LoggerMiddleware', () => {
  it('registra método, caminho sem query, status e duração, sem o corpo', () => {
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    const res = Object.assign(new EventEmitter(), { statusCode: 200 });
    const next = vi.fn();
    const req = {
      method: 'POST',
      originalUrl: '/api/auth/redefinir-senha?origem=email',
      body: { token: 'segredo', novaSenha: 'Senha123!', cpf: '52998224725' },
    };

    new LoggerMiddleware().use(
      req as unknown as Request,
      res as unknown as Response,
      next as NextFunction,
    );
    expect(next).toHaveBeenCalled();
    res.emit('finish');

    const [mensagem] = log.mock.calls[0] as [string];
    expect(mensagem).toMatch(/^POST \/api\/auth\/redefinir-senha 200 \d+\.\dms$/);
    expect(mensagem).not.toMatch(/segredo|Senha123|52998224725|origem/);
    log.mockRestore();
  });
});
