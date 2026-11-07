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
  ParseFilePipe,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LIMITE_UPLOAD_FOTO, type ArquivoFoto } from '../common/utils/foto-perfil.js';
import { ClientesService } from './clientes.service.js';
import { CreateClienteDto } from './dto/create-cliente.dto.js';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';
import { Public } from '../common/decorators/public.decorator.js';

@ApiTags('Clientes')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @Public()
  @Post()
  @UseInterceptors(FileInterceptor('foto', { limits: { fileSize: LIMITE_UPLOAD_FOTO, files: 1 } }))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiOperation({
    summary: 'Cadastra um novo cliente com suas credenciais de usuário e, opcionalmente, a foto (JPG, PNG ou WebP; até 2 MB)',
  })
  @ApiResponse({ status: 201, description: 'Cliente criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados ou foto inválidos.' })
  @ApiResponse({ status: 409, description: 'Email ou CPF já cadastrado.' })
  create(
    @Body() createClienteDto: CreateClienteDto,
    @UploadedFile(new ParseFilePipe({ fileIsRequired: false })) foto?: ArquivoFoto,
  ) {
    return this.clientesService.create(createClienteDto, foto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todos os clientes cadastrados' })
  findAll() {
    return this.clientesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um cliente pelo seu ID' })
  findOne(@Param('id') id: string) {
    return this.clientesService.findOne(id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('foto', { limits: { fileSize: LIMITE_UPLOAD_FOTO, files: 1 } }))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiOperation({ summary: 'Atualiza os dados de um cliente e, opcionalmente, a foto (JPG, PNG ou WebP; até 2 MB)' })
  update(
    @Param('id') id: string,
    @Body() updateClienteDto: UpdateClienteDto,
    @UploadedFile(new ParseFilePipe({ fileIsRequired: false })) foto?: ArquivoFoto,
  ) {
    return this.clientesService.update(id, updateClienteDto, foto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um cliente e seu usuário vinculado' })
  remove(@Param('id') id: string) {
    return this.clientesService.remove(id);
  }
}