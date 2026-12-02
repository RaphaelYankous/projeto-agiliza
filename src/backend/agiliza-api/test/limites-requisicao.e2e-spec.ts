import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { LIMITE_GLOBAL } from '../src/common/limites-requisicao.js';
import { criarAppTeste, type AppTeste } from './helpers/http-app.js';

describe('Limite de requisições — HTTP', () => {
  let contexto: AppTeste;
  const auth = { login: vi.fn(async () => ({ access_token: 'jwt' })) };

  beforeAll(async () => {
    contexto = await criarAppTeste({
      imports: [ThrottlerModule.forRoot([{ name: 'default', ...LIMITE_GLOBAL }])],
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    });
  });
  afterAll(async () => contexto?.app.close());

  it('bloqueia com 429 a sexta tentativa de login no mesmo minuto', async () => {
    const servidor = contexto.app.getHttpServer();
    const tentar = () =>
      request(servidor).post('/api/auth/login').send({ email: 'ana@example.com', senha: 'x' });

    for (let i = 0; i < 5; i++) {
      await tentar().expect(200);
    }
    await tentar().expect(429);
    expect(auth.login).toHaveBeenCalledTimes(5);
  });
});
