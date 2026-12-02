import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { Estabelecimento } from '../estabelecimentos/entities/estabelecimento.entity.js';
import { EstabelecimentosModule } from '../estabelecimentos/estabelecimentos.module.js';
import { Favorito } from './entities/favorito.entity.js';
import { FavoritosController } from './favoritos.controller.js';
import { FavoritosService } from './favoritos.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Favorito, Cliente, Estabelecimento]), EstabelecimentosModule],
  controllers: [FavoritosController],
  providers: [FavoritosService],
})
export class FavoritosModule {}
