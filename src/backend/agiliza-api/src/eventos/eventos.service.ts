import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Evento, EventoDocument } from './schemas/evento.schema.js';
import { isObjectIdOrHexString, Model } from 'mongoose';
import { EventoCreateDto } from './dto/evento-create.dto.js';
import { EventoUpdateDto } from './dto/evento-update.dto.js';
import { EventoResponseDto } from './dto/evento-response.dto.js';

@Injectable()
export class EventosService {
  constructor(@InjectModel(Evento.name) private eventoModel: Model<Evento>) {}

  async create(dto: EventoCreateDto): Promise<EventoResponseDto> {
    const evento = new this.eventoModel(dto);
    const eventoSalvo = await evento.save();
    return this.toResponse(eventoSalvo);
  }

  async findAll(): Promise<EventoResponseDto[]> {
    const eventos = await this.eventoModel.find().exec();
    return eventos.map((evento) => this.toResponse(evento));
  }

  async findOne(id: string): Promise<EventoResponseDto> {
    this.validateId(id);
    const evento = await this.eventoModel.findById(id).exec();

    if (!evento) {
      throw new NotFoundException('Evendo não encontrado');
    }

    return this.toResponse(evento);
  }

  async update(id: string, dto: EventoUpdateDto): Promise<EventoResponseDto> {
    this.validateId(id);

    const evento = await this.eventoModel
      .findByIdAndUpdate(id, dto, { returnDocument: 'after', runValidators: true })
      .exec();

    if (!evento) {
      throw new NotFoundException('Evento não encontrado');
    }

    return this.toResponse(evento);
  }

  async delete(id: string) {
    this.validateId(id);

    const evento = await this.eventoModel.findByIdAndDelete(id);

    if (!evento) {
      throw new NotFoundException('Evento não encontrado');
    }
  }

  private validateId(id: string): void {
    if (!isObjectIdOrHexString(id)) {
      throw new BadRequestException('ID de evento inválido');
    }
  }

  private toResponse(evento: EventoDocument): EventoResponseDto {
    const response = new EventoResponseDto();

    response.id = evento._id.toString();
    response.nome = evento.nome;
    response.data = evento.data.toISOString();

    return response;
  }
}
