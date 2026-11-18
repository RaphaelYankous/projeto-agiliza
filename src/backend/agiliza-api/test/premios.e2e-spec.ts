import { getModelToken } from '@nestjs/mongoose';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Avaliacao } from '../src/avaliacoes/schemas/avaliacao.schema.js';
import { EstabelecimentosService } from '../src/estabelecimentos/estabelecimentos.service.js';
import { Estabelecimento } from '../src/estabelecimentos/entities/estabelecimento.entity.js';
import { PremioFidelidade } from '../src/fidelidade/entities/premio-fidelidade.entity.js';
import { PremiosController } from '../src/fidelidade/premios.controller.js';
import { PremiosService } from '../src/fidelidade/premios.service.js';
import { Profissional } from '../src/profissionais/entities/profissional.entity.js';
import { Servico } from '../src/servicos/entities/servico.entity.js';
import { Role } from '../src/usuarios/entities/usuario.entity.js';
import { estabelecimento, ESTABELECIMENTO_ID, ID } from './helpers/fixtures.js';
import { repositoryMock } from './helpers/mocks.js';
import { criarAppTeste, testarRotasProtegidas, type AppTeste } from './helpers/http-app.js';

const PREMIO_ID = '3b9a6c2e-7f4d-4e1a-9c8b-2d5e6f7a8b9c';
const SERVICO_ID = '5c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f';

function premio(dados: Partial<PremioFidelidade> = {}) {
  return Object.assign(new PremioFidelidade(), {
    id: PREMIO_ID,
    estabelecimentoId: ESTABELECIMENTO_ID,
    servicoId: SERVICO_ID,
    desconto: 50,
    pontosNecessarios: 200,
    servico: { id: SERVICO_ID, nome: 'Corte' },
    ...dados,
  });
}

describe('Prêmios de fidelidade do gestor — HTTP', () => {
  let contexto: AppTeste;
  const estabelecimentoRepository = repositoryMock(estabelecimento());
  const premioRepository = { ...repositoryMock(premio()), findOneOrFail: vi.fn() };
  const servicoRepository = repositoryMock(new Servico());
  const rota = '/api/estabelecimentos/meu/premios';
  const rotaDoPremio = `${rota}/${PREMIO_ID}`;
  const corpo = { servicoId: SERVICO_ID, desconto: 50, pontosNecessarios: 200 };

  const servidor = () => request(contexto.app.getHttpServer());
  const comoGestor = (requisicao: request.Test) =>
    requisicao.auth(contexto.token(Role.GESTOR, ID), { type: 'bearer' });

  beforeAll(async () => {
    contexto = await criarAppTeste({
      controllers: [PremiosController],
      providers: [
        PremiosService,
        EstabelecimentosService,
        { provide: getRepositoryToken(PremioFidelidade), useValue: premioRepository },
        { provide: getRepositoryToken(Estabelecimento), useValue: estabelecimentoRepository },
        { provide: getRepositoryToken(Servico), useValue: servicoRepository },
        { provide: getRepositoryToken(Profissional), useValue: { find: vi.fn(async () => []) } },
        { provide: getModelToken(Avaliacao.name), useValue: { find: () => ({ exec: async () => [] }) } },
      ],
    });
  });

  beforeEach(() => {
    Object.assign(estabelecimentoRepository, repositoryMock(estabelecimento()));
    Object.assign(premioRepository, repositoryMock(premio()), {
      findOneBy: vi.fn(async (criterio: Partial<PremioFidelidade>) => (criterio.id ? premio() : null)),
      findOneOrFail: vi.fn(async () => premio()),
    });
    Object.assign(servicoRepository, repositoryMock(new Servico()));
  });

  afterAll(async () => contexto?.app.close());

  testarRotasProtegidas(() => contexto, [
    { metodo: 'get', caminho: rota },
    { metodo: 'post', caminho: rota },
    { metodo: 'patch', caminho: rotaDoPremio },
    { metodo: 'delete', caminho: rotaDoPremio },
  ]);

  describe.each([Role.CLIENTE, Role.PROFISSIONAL])('perfil %s', (perfil) => {
    it.each([
      ['get', rota],
      ['post', rota],
      ['patch', rotaDoPremio],
      ['delete', rotaDoPremio],
    ] as const)('recebe 403 em %s %s', async (metodo, caminho) => {
      await servidor()[metodo](caminho).auth(contexto.token(perfil), { type: 'bearer' }).send(corpo).expect(403);
      expect(estabelecimentoRepository.findOne).not.toHaveBeenCalled();
    });
  });

  describe('gestor sem estabelecimento', () => {
    it.each([
      ['get', rota],
      ['post', rota],
      ['patch', rotaDoPremio],
      ['delete', rotaDoPremio],
    ] as const)('recebe 404 em %s %s', async (metodo, caminho) => {
      estabelecimentoRepository.findOne.mockResolvedValueOnce(null);
      const resposta = await comoGestor(servidor()[metodo](caminho)).send(corpo).expect(404);
      expect(resposta.body.message).toBe('Você ainda não possui um estabelecimento cadastrado.');
    });
  });

  it('lista os prêmios do estabelecimento do gestor', async () => {
    const resposta = await comoGestor(servidor().get(rota)).expect(200);

    expect(resposta.body).toEqual([
      expect.objectContaining({ id: PREMIO_ID, desconto: 50, pontosNecessarios: 200, servico: { id: SERVICO_ID, nome: 'Corte' } }),
    ]);
    expect(estabelecimentoRepository.findOne).toHaveBeenCalledWith({ where: { gestorId: ID } });
  });

  it('cria um prêmio e responde 201 com o serviço', async () => {
    const resposta = await comoGestor(servidor().post(rota)).send(corpo).expect(201);

    expect(resposta.body).toEqual(expect.objectContaining({ id: PREMIO_ID, servico: { id: SERVICO_ID, nome: 'Corte' } }));
    expect(premioRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ ...corpo, estabelecimentoId: ESTABELECIMENTO_ID }),
    );
  });

  it('ignora o estabelecimentoId enviado no corpo', async () => {
    await comoGestor(servidor().post(rota)).send({ ...corpo, estabelecimentoId: 'outro' }).expect(201);

    expect(premioRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ estabelecimentoId: ESTABELECIMENTO_ID }),
    );
  });

  it.each([
    ['desconto 0', { desconto: 0 }],
    ['desconto 101', { desconto: 101 }],
    ['desconto 12.5', { desconto: 12.5 }],
    ['pontos 0', { pontosNecessarios: 0 }],
    ['pontos 1.5', { pontosNecessarios: 1.5 }],
    ['servicoId inválido', { servicoId: 'abc' }],
  ])('recusa %s com 400', async (_cenario, dados) => {
    await comoGestor(servidor().post(rota)).send({ ...corpo, ...dados }).expect(400);
    expect(premioRepository.save).not.toHaveBeenCalled();
  });

  it('recusa serviço de outro estabelecimento com 400', async () => {
    servicoRepository.existsBy.mockResolvedValueOnce(false);

    await comoGestor(servidor().post(rota)).send(corpo).expect(400);
    expect(premioRepository.save).not.toHaveBeenCalled();
  });

  it('recusa o mesmo serviço e desconto com 409', async () => {
    premioRepository.findOneBy.mockResolvedValueOnce(premio({ id: 'outro-premio' }));

    const resposta = await comoGestor(servidor().post(rota)).send(corpo).expect(409);
    expect(resposta.body.message).toBe('Já existe um prêmio com este desconto para este serviço.');
  });

  it('edita um prêmio do estabelecimento', async () => {
    premioRepository.findOneOrFail.mockResolvedValueOnce(premio({ pontosNecessarios: 300 }));

    const resposta = await comoGestor(servidor().patch(rotaDoPremio)).send({ pontosNecessarios: 300 }).expect(200);

    expect(resposta.body).toEqual(expect.objectContaining({ pontosNecessarios: 300 }));
  });

  it('recusa editar com serviço de outro estabelecimento com 400', async () => {
    servicoRepository.existsBy.mockResolvedValueOnce(false);

    await comoGestor(servidor().patch(rotaDoPremio))
      .send({ servicoId: '9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b' })
      .expect(400);
  });

  it('exclui um prêmio do estabelecimento com 204', async () => {
    await comoGestor(servidor().delete(rotaDoPremio)).expect(204);
    expect(premioRepository.remove).toHaveBeenCalled();
  });

  it.each(['patch', 'delete'] as const)('responde 403 ao %s de prêmio de outro estabelecimento', async (metodo) => {
    premioRepository.findOneBy.mockResolvedValueOnce(premio({ estabelecimentoId: 'outro' }));

    await comoGestor(servidor()[metodo](rotaDoPremio)).send({ pontosNecessarios: 300 }).expect(403);
    expect(premioRepository.save).not.toHaveBeenCalled();
    expect(premioRepository.remove).not.toHaveBeenCalled();
  });

  it.each(['patch', 'delete'] as const)('responde 404 ao %s de prêmio inexistente', async (metodo) => {
    premioRepository.findOneBy.mockResolvedValueOnce(null);

    await comoGestor(servidor()[metodo](rotaDoPremio)).send({ pontosNecessarios: 300 }).expect(404);
  });

  describe('consulta do cliente', () => {
    const rotaDoCliente = `/api/estabelecimentos/${ESTABELECIMENTO_ID}/premios`;
    const comoCliente = (requisicao: request.Test) =>
      requisicao.auth(contexto.token(Role.CLIENTE), { type: 'bearer' });

    beforeEach(() => {
      estabelecimentoRepository.findOne.mockResolvedValue(
        Object.assign(estabelecimento(), { fidelidade: true }),
      );
    });

    testarRotasProtegidas(() => contexto, [{ metodo: 'get', caminho: rotaDoCliente }]);

    it('lista os prêmios do estabelecimento com a fidelidade ligada', async () => {
      const resposta = await comoCliente(servidor().get(rotaDoCliente)).expect(200);

      expect(resposta.body).toEqual([
        expect.objectContaining({ id: PREMIO_ID, desconto: 50, pontosNecessarios: 200, servico: { id: SERVICO_ID, nome: 'Corte' } }),
      ]);
      expect(estabelecimentoRepository.findOne).toHaveBeenCalledWith({ where: { id: ESTABELECIMENTO_ID } });
      expect(premioRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { estabelecimentoId: ESTABELECIMENTO_ID } }),
      );
    });

    it('responde 404 quando a fidelidade está desligada', async () => {
      estabelecimentoRepository.findOne.mockResolvedValue(
        Object.assign(estabelecimento(), { fidelidade: false }),
      );

      const resposta = await comoCliente(servidor().get(rotaDoCliente)).expect(404);
      expect(resposta.body.message).toBe('Este estabelecimento não participa do programa de fidelidade.');
      expect(premioRepository.find).not.toHaveBeenCalled();
    });

    it('responde 404 quando o estabelecimento não existe', async () => {
      estabelecimentoRepository.findOne.mockResolvedValue(null);

      const resposta = await comoCliente(servidor().get(rotaDoCliente)).expect(404);
      expect(resposta.body.message).toBe(`Estabelecimento com ID ${ESTABELECIMENTO_ID} não encontrado.`);
      expect(premioRepository.find).not.toHaveBeenCalled();
    });

    it.each([Role.GESTOR, Role.PROFISSIONAL])('responde 403 ao perfil %s', async (perfil) => {
      await servidor().get(rotaDoCliente).auth(contexto.token(perfil), { type: 'bearer' }).expect(403);
      expect(estabelecimentoRepository.findOne).not.toHaveBeenCalled();
    });

    it('não confunde a rota do gestor com a do cliente', async () => {
      await comoCliente(servidor().get(rota)).expect(403);
      expect(estabelecimentoRepository.findOne).not.toHaveBeenCalled();
    });
  });
});
