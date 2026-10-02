import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EventoDocument = HydratedDocument<Evento>;

@Schema()
export class Evento {
  @Prop({ type: String, required: true })
  nome: string;

  @Prop({ type: Date, required: true })
  data: Date;
}

export const EventoSchema = SchemaFactory.createForClass(Evento);
