import { CreateProfissionalDto } from './create-profissional.dto.js';
import { UpdateProfissionalDto } from './update-profissional.dto.js';
import { ID, ESTABELECIMENTO_ID } from '../../../test/helpers/fixtures.js';
import { testarDto } from '../../../test/helpers/validation.js';

testarDto({
  nome: 'DTOs de Profissional',
  criar: CreateProfissionalDto,
  atualizar: UpdateProfissionalDto,
  dados: { usuarioId: ID, estabelecimentoId: ESTABELECIMENTO_ID },
  obrigatorios: ['usuarioId'],
  invalidos: [
    ['usuarioId', 123],
    ['estabelecimentoId', 123],
  ],
});
