import { getConnectionToken } from '@nestjs/mongoose';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { HealthController } from '../src/health/health.controller.js';
import { criarAppTeste, type AppTeste } from './helpers/http-app.js';

describe('Saúde — HTTP', () => {
  let contexto: AppTeste;
  const dataSource = { query: vi.fn(async () => [{ 1: 1 }]) };
  const mongo = { readyState: 1 };

  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [HealthController],
      providers: [
        { provide: DataSource, useValue: dataSource },
        { provide: getConnectionToken(), useValue: mongo },
      ],
    });
  });
  beforeEach(() => {
    dataSource.query.mockReset().mockResolvedValue([{ 1: 1 }]);
    mongo.readyState = 1;
  });
  afterAll(async () => contexto?.app.close());

  it('GET /health é público e responde 200 com os dois bancos de pé', async () => {
    const resposta = await request(contexto.app.getHttpServer()).get('/api/health').expect(200);
    expect(resposta.body).toEqual({ status: 'ok', mysql: 'ok', mongodb: 'ok' });
  });

  it('responde 503 quando o MySQL não responde', async () => {
    dataSource.query.mockRejectedValueOnce(new Error('ECONNREFUSED'));
    const resposta = await request(contexto.app.getHttpServer()).get('/api/health').expect(503);
    expect(resposta.body).toMatchObject({ mysql: 'erro', mongodb: 'ok' });
  });

  it('responde 503 quando o MongoDB está desconectado', async () => {
    mongo.readyState = 0;
    const resposta = await request(contexto.app.getHttpServer()).get('/api/health').expect(503);
    expect(resposta.body).toMatchObject({ mysql: 'ok', mongodb: 'erro' });
  });
});
