import 'reflect-metadata';
import { validate } from 'class-validator';
import { CreatePremioDto } from './create-premio.dto.js';
import { UpdatePremioDto } from './update-premio.dto.js';

const dadosValidos: CreatePremioDto = {
  servicoId: '8f47e310-235b-4d52-9862-c9be5f7e6a98',
  desconto: 50,
  pontosNecessarios: 200,
};

async function camposInvalidos(dto: object) {
  const erros = await validate(dto);
  return erros.map((erro) => erro.property);
}

describe('CreatePremioDto', () => {
  it('aceita um prêmio válido', async () => {
    await expect(camposInvalidos(Object.assign(new CreatePremioDto(), dadosValidos))).resolves.toEqual([]);
  });

  it.each([1, 100])('aceita desconto igual a %j', async (desconto) => {
    const dto = Object.assign(new CreatePremioDto(), dadosValidos, { desconto });
    await expect(camposInvalidos(dto)).resolves.toEqual([]);
  });

  it('aceita 1 ponto', async () => {
    const dto = Object.assign(new CreatePremioDto(), dadosValidos, { pontosNecessarios: 1 });
    await expect(camposInvalidos(dto)).resolves.toEqual([]);
  });

  it.each(Object.keys(dadosValidos))('exige o campo %s', async (campo) => {
    const dados: Record<string, unknown> = { ...dadosValidos };
    delete dados[campo];
    await expect(camposInvalidos(Object.assign(new CreatePremioDto(), dados))).resolves.toEqual([campo]);
  });

  it.each(['abc', 123, ''])('rejeita servicoId igual a %j', async (servicoId) => {
    const dto = Object.assign(new CreatePremioDto(), dadosValidos, { servicoId });
    await expect(camposInvalidos(dto)).resolves.toEqual(['servicoId']);
  });

  it.each([0, 101, -5, 12.5, '50', null])('rejeita desconto igual a %j', async (desconto) => {
    const dto = Object.assign(new CreatePremioDto(), dadosValidos, { desconto });
    await expect(camposInvalidos(dto)).resolves.toEqual(['desconto']);
  });

  it.each([0, -1, 1.5, '200', null])('rejeita pontosNecessarios igual a %j', async (pontosNecessarios) => {
    const dto = Object.assign(new CreatePremioDto(), dadosValidos, { pontosNecessarios });
    await expect(camposInvalidos(dto)).resolves.toEqual(['pontosNecessarios']);
  });
});

describe('UpdatePremioDto', () => {
  it('aceita body vazio por ser uma atualização parcial', async () => {
    await expect(camposInvalidos(new UpdatePremioDto())).resolves.toEqual([]);
  });

  it.each(Object.entries(dadosValidos))('aceita atualizar somente %s', async (campo, valor) => {
    await expect(camposInvalidos(Object.assign(new UpdatePremioDto(), { [campo]: valor }))).resolves.toEqual([]);
  });

  it.each([
    ['servicoId', 'abc'],
    ['desconto', 101],
    ['pontosNecessarios', 0],
  ])('mantém a validação do campo %s quando informado', async (campo, valor) => {
    await expect(camposInvalidos(Object.assign(new UpdatePremioDto(), { [campo]: valor }))).resolves.toEqual([campo]);
  });
});
