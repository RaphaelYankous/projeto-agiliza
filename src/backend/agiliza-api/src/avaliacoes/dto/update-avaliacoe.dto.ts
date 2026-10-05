import { PartialType } from '@nestjs/swagger';
import { CreateAvaliacoeDto } from './create-avaliacoe.dto.js';

export class UpdateAvaliacoeDto extends PartialType(CreateAvaliacoeDto) {}
