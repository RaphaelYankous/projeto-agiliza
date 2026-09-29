import { PartialType } from '@nestjs/swagger';
import { CreateProfissionalDto } from './create-profissional.dto.js';

export class UpdateProfissionalDto extends PartialType(
  CreateProfissionalDto,
) {}