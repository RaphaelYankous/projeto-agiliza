import { Module } from '@nestjs/common';
import { EventosService } from './eventos.service.js';
import { EventosController } from './eventos.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Evento, EventoSchema } from './schemas/evento.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Evento.name, schema: EventoSchema, collection: 'eventos' }]),
  ],
  controllers: [EventosController],
  providers: [EventosService],
})
export class EventosModule {}
