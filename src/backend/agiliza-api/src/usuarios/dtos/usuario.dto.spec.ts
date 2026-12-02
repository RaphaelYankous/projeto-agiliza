import 'reflect-metadata';
import { validate } from 'class-validator';
import { UsuarioDto } from './usuario.dto.js';
import { UsuarioLoginDto } from './usuario-login.dto.js';
import { dadosPessoa } from '../../../test/helpers/fixtures.js';
import { testarDto } from '../../../test/helpers/validation.js';

testarDto({
  nome: 'UsuarioDto',
  criar: UsuarioDto,
  dados: dadosPessoa,
  obrigatorios: Object.keys(dadosPessoa),
  invalidos: [
    ['email', 'invalido'],
    ['senha', ''],
    ['senha', 'curta12'],
    ['nome', ''],
    ['sobrenome', 123],
    ['cpf', '1234567890'],
    ['cpf', '123456789012345'],
    ['cpf', '52998224726'],
    ['telefone', '1234567'],
    ['telefone', '123456789012345678901'],
  ],
});

testarDto({
  nome: 'UsuarioLoginDto',
  criar: UsuarioLoginDto,
  dados: { email: dadosPessoa.email, senha: dadosPessoa.senha },
  obrigatorios: ['email', 'senha'],
  invalidos: [
    ['email', 'invalido'],
    ['senha', ''],
  ],
});

describe('UsuarioDto — CPF', () => {
  it('aceita o CPF com máscara', async () => {
    const erros = await validate(
      Object.assign(new UsuarioDto(), dadosPessoa, { cpf: '529.982.247-25' }),
    );
    expect(erros).toEqual([]);
  });
});

describe('UsuarioLoginDto — contas antigas', () => {
  it('aceita senha com menos de 8 caracteres, criada antes da regra atual', async () => {
    const erros = await validate(
      Object.assign(new UsuarioLoginDto(), { email: dadosPessoa.email, senha: 'abc123' }),
    );
    expect(erros).toEqual([]);
  });
});
