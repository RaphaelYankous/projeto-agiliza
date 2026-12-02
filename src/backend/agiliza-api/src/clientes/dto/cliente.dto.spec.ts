import 'reflect-metadata';
import { validate } from 'class-validator';
import { CreateClienteDto } from './create-cliente.dto.js';
import { UpdateClienteDto } from './update-cliente.dto.js';
import { dadosPessoa } from '../../../test/helpers/fixtures.js';
import { testarDto } from '../../../test/helpers/validation.js';

testarDto({
  nome: 'DTOs de Cliente',
  criar: CreateClienteDto,
  atualizar: UpdateClienteDto,
  dados: dadosPessoa,
  obrigatorios: Object.keys(dadosPessoa),
  acompanhantesNoPatch: { senha: { senhaAtual: 'SenhaAntiga1' } },
  invalidos: [
    ['nome', ''],
    ['sobrenome', 123],
    ['email', 'invalido'],
    ['senha', '12345'],
    ['senha', 'curta12'],
    ['cpf', '52998224726'],
    ['cpf', ''],
    ['telefone', 123],
  ],
});

describe('UpdateClienteDto — troca de senha', () => {
  it('exige a senha atual quando a senha nova é enviada', async () => {
    const erros = await validate(Object.assign(new UpdateClienteDto(), { senha: 'NovaSenha123' }));
    expect(erros.map((erro) => erro.property)).toEqual(['senhaAtual']);
  });
});
