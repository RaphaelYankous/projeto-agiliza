import { PartialType } from '@nestjs/swagger';
import { EventoCreateDto } from './evento-create.dto.js';

export class EventoUpdateDto extends PartialType(EventoCreateDto) {}
