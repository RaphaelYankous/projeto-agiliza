import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsUUID, Max, Min } from 'class-validator';

export class CreatePremioDto {
  @ApiProperty({ example: 'a1b2c3d4-0000-0000-0000-000000000000', description: 'Serviço do estabelecimento' })
  @IsUUID()
  servicoId: string;

  @ApiProperty({ example: 50, description: 'Desconto em %, de 1 a 100' })
  @IsInt()
  @Min(1)
  @Max(100)
  desconto: number;

  @ApiProperty({ example: 200, description: 'Pontos necessários para o resgate' })
  @IsInt()
  @Min(1)
  pontosNecessarios: number;
}
