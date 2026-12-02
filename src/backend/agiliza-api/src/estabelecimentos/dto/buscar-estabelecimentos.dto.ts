import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBooleanString,
  IsIn,
  IsInt,
  Max,
  Min,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import type { OrdemBusca, OrdenacaoBusca } from '../estabelecimentos.service.js';
import { CATEGORIAS_ESTABELECIMENTO } from '../categorias.js';

const ORDENACOES: OrdenacaoBusca[] = ['distancia', 'preco', 'avaliacao', 'nome'];
const ORDENS: OrdemBusca[] = ['asc', 'desc'];

export class BuscarEstabelecimentosDto {
  @ApiPropertyOptional({
    example: 'Barbearia',
    description: 'Trecho do nome do estabelecimento (busca sem diferenciar maiúsculas de minúsculas)',
  })
  @IsString()
  @IsOptional()
  nome?: string;

  @ApiPropertyOptional({
    enum: ORDENACOES,
    default: 'avaliacao',
    description: 'Critério de ordenação dos resultados',
  })
  @IsIn(ORDENACOES)
  @IsOptional()
  ordenarPor?: OrdenacaoBusca;

  @ApiPropertyOptional({
    enum: ORDENS,
    description: 'Direção da ordenação (padrão: asc para distância/preço/nome e desc para avaliação)',
  })
  @IsIn(ORDENS)
  @IsOptional()
  ordem?: OrdemBusca;

  @ApiPropertyOptional({
    example: -19.9167,
    description: 'Latitude do cliente para calcular a distância até o estabelecimento',
  })
  @IsLatitude()
  @IsOptional()
  lat?: string;

  @ApiPropertyOptional({
    example: -43.9345,
    description: 'Longitude do cliente para calcular a distância até o estabelecimento',
  })
  @IsLongitude()
  @IsOptional()
  lng?: string;

  @ApiPropertyOptional({
    example: 10,
    description: 'Raio máximo em quilômetros (apenas quando lat e lng são informados)',
  })
  @Type(() => Number)
  @IsPositive()
  @IsOptional()
  raio?: string;

  @ApiPropertyOptional({ enum: CATEGORIAS_ESTABELECIMENTO, description: 'Somente estabelecimentos desta categoria' })
  @IsIn(CATEGORIAS_ESTABELECIMENTO)
  @IsOptional()
  categoria?: string;

  @ApiPropertyOptional({ example: 'corte', description: 'Trecho do nome de um serviço oferecido' })
  @IsString()
  @IsOptional()
  servico?: string;

  @ApiPropertyOptional({ example: 4, minimum: 1, maximum: 5, description: 'Nota média mínima' })
  @Type(() => Number)
  @Min(1)
  @Max(5)
  @IsOptional()
  notaMinima?: number;

  @ApiPropertyOptional({ example: 'true', description: 'Somente estabelecimentos abertos agora' })
  @IsBooleanString()
  @IsOptional()
  abertoAgora?: string;

  @ApiPropertyOptional({ example: 1, minimum: 1, description: 'Página (começa em 1); use com limite' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pagina?: number;

  @ApiPropertyOptional({ example: 20, minimum: 1, maximum: 100, description: 'Itens por página. O total vem no cabeçalho X-Total-Count' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limite?: number;
}
