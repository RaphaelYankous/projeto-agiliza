import { PartialType } from '@nestjs/swagger';
import { CreatePremioDto } from './create-premio.dto.js';

export class UpdatePremioDto extends PartialType(CreatePremioDto) {}
