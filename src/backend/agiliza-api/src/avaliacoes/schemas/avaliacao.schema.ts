import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AvaliacaoDocument = HydratedDocument<Avaliacao>;

@Schema({ timestamps: true, collection: 'avaliacoes' })
export class Avaliacao {
  @Prop({ required: true, index: true })
  clienteId: string;

  @Prop({ required: true, index: true })
  profissionalId: string;

  // A unicidade por agendamento é garantida pela coleção avaliacoes_vinculos;
  // aqui o índice só acelera a consulta "este agendamento já foi avaliado?".
  @Prop({ required: true, index: true })
  agendamentoId: string;

  @Prop({ required: true, min: 1, max: 5 })
  nota: number;

  @Prop()
  comentario?: string;
}

export const AvaliacaoSchema = SchemaFactory.createForClass(Avaliacao);
