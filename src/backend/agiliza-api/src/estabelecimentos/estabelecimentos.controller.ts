import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EstabelecimentosService } from './estabelecimentos.service.js';
import { BuscarEstabelecimentosDto } from './dto/buscar-estabelecimentos.dto.js';
import { CreateEstabelecimentoDto } from './dto/create-estabelecimento.dto.js';
import { UpdateEstabelecimentoDto } from './dto/update-estabelecimento.dto.js';

@ApiTags('Estabelecimentos')
@ApiBearerAuth()
@Controller('estabelecimentos')
export class EstabelecimentosController {
  constructor(private readonly estabelecimentosService: EstabelecimentosService) {}

  @Post()
  @ApiOperation({ summary: 'Cadastra um novo estabelecimento' })
  create(@Body() createDto: CreateEstabelecimentoDto) {
    return this.estabelecimentosService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todos os estabelecimentos' })
  findAll() {
    return this.estabelecimentosService.findAll();
  }

  @Get('busca')
  @ApiOperation({
    summary: 'Busca estabelecimentos pelo nome e ordena por distância, preço ou avaliação',
  })
  buscar(@Query() filtros: BuscarEstabelecimentosDto) {
    return this.estabelecimentosService.buscar(filtros);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Recupera os detalhes de um estabelecimento por ID' })
  findOne(@Param('id') id: string) {
    return this.estabelecimentosService.findOne(id);
  }

  @Get('gestor/:gestorId')
  @ApiOperation({ summary: 'Lista estabelecimentos de um gestor' })
  findByGestorId(@Param('gestorId') gestorId: string) {
    return this.estabelecimentosService.findByGestorId(gestorId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza dados de um estabelecimento' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateEstabelecimentoDto,
  ) {
    return this.estabelecimentosService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um estabelecimento' })
  remove(@Param('id') id: string) {
    return this.estabelecimentosService.remove(id);
  }
}
