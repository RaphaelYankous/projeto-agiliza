import 'reflect-metadata';
import { validate } from 'class-validator';
import { CreateEstabelecimentoDto } from './create-estabelecimento.dto.js';
import { UpdateEstabelecimentoDto } from './update-estabelecimento.dto.js';
import { dadosEstabelecimento } from '../../../test/helpers/fixtures.js';
import { testarDto } from '../../../test/helpers/validation.js';

testarDto({
  nome: 'DTOs de Estabelecimento',
  criar: CreateEstabelecimentoDto,
  atualizar: UpdateEstabelecimentoDto,
  dados: dadosEstabelecimento,
  obrigatorios: Object.keys(dadosEstabelecimento).filter((campo) => campo !== 'gestorId'),
  invalidos: [
    ['nome', ''],
    ['razaoSocial', 123],
    ['cnpj', ''],
    ['cnpj', '12.345.678/0001-95'],
    ['cnpj', '12345678000190'],
    ['cnpj', '1234567800019'],
    ['cnpj', '00000000000000'],
    ['cnpj', 12345678000195],
    ['email', 'invalido'],
    ['endereco', ''],
    ['telefone', 123],
    ['gestorId', ''],
    ['horarioAbertura', ''],
    ['horarioAbertura', '9:00'],
    ['horarioAbertura', '24:00'],
    ['horarioAbertura', '09:00:00'],
    ['horarioFechamento', 123],
    ['horarioFechamento', 'abc'],
    ['horarioFechamento', '18:60'],
    ['latitude', -90.1],
    ['latitude', 90.1],
    ['longitude', -180.1],
    ['longitude', 180.1],
    ['latitude', '-19.9'],
    ['descricao', 123],
    ['fidelidade', 'true'],
    ['redeSocial', 'link'],
    ['redeSocial', [123]],
    ['redeSocial', ['1', '2', '3', '4', '5', '6']],
  ],
});

it.each([
  [-90, -180],
  [90, 180],
  [0, 0],
])('aceita coordenadas nos limites (%s, %s)', async (latitude, longitude) => {
  const dto = Object.assign(new CreateEstabelecimentoDto(), dadosEstabelecimento, {
    latitude,
    longitude,
  });
  await expect(validate(dto)).resolves.toEqual([]);
});

it('aceita cinco redes sociais e fidelidade false', async () => {
  const dto = Object.assign(new CreateEstabelecimentoDto(), dadosEstabelecimento, {
    redeSocial: ['1', '2', '3', '4', '5'],
    fidelidade: false,
  });
  await expect(validate(dto)).resolves.toEqual([]);
});

it.each(['12ABC34501DE35', '12abc34501de35'])('aceita CNPJ alfanumérico %s', async (cnpj) => {
  const dto = Object.assign(new CreateEstabelecimentoDto(), dadosEstabelecimento, { cnpj });
  await expect(validate(dto)).resolves.toEqual([]);
});

it('recusa CNPJ inválido com uma única mensagem', async () => {
  const dto = Object.assign(new CreateEstabelecimentoDto(), dadosEstabelecimento, {
    cnpj: '12.345.678/0001-90',
  });
  const [erro] = await validate(dto);
  expect(Object.values(erro.constraints ?? {})).toEqual(['CNPJ inválido.']);
});

it.each([
  ['horarioAbertura', 'O horário de abertura deve estar no formato HH:MM.'],
  ['horarioFechamento', 'O horário de fechamento deve estar no formato HH:MM.'],
])('recusa %s fora do formato HH:MM com a mensagem do campo', async (campo, mensagem) => {
  const dto = Object.assign(new UpdateEstabelecimentoDto(), { [campo]: '9h' });
  const [erro] = await validate(dto);
  expect(Object.values(erro.constraints ?? {})).toEqual([mensagem]);
});
