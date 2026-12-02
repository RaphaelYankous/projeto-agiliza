import 'reflect-metadata';
import { validate } from 'class-validator';
import { GestorCreateDto } from './gestor-create.dto.js';
import { GestorUpdateDto } from './gestor-update.dto.js';
import { dadosPessoa } from '../../../test/helpers/fixtures.js';
import { testarDto } from '../../../test/helpers/validation.js';

testarDto({
  nome: 'DTOs de Gestor',
  criar: GestorCreateDto,
  atualizar: GestorUpdateDto,
  dados: dadosPessoa,
  obrigatorios: Object.keys(dadosPessoa),
  acompanhantesNoPatch: { senha: { senhaAtual: 'SenhaAntiga1' } },
  invalidos: [
    ['nome', ''],
    ['sobrenome', 123],
    ['email', 'invalido'],
    ['senha', ''],
    ['senha', 'curta12'],
    ['cpf', '52998224726'],
    ['cpf', '1234567890'],
    ['cpf', '123456789012345'],
    ['telefone', '1234567'],
    ['telefone', '123456789012345678901'],
  ],
});

describe('GestorUpdateDto — troca de senha', () => {
  it('exige a senha atual quando a senha nova é enviada', async () => {
    const erros = await validate(Object.assign(new GestorUpdateDto(), { senha: 'NovaSenha123' }));
    expect(erros.map((erro) => erro.property)).toEqual(['senhaAtual']);
  });
});
