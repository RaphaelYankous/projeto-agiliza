import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { AdminsController } from './admins.controller.js';
import { AdminsService } from './admins.service.js';
import { Admin } from './entities/admin.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Admin, Usuario])],
  controllers: [AdminsController],
  providers: [AdminsService],
})
export class AdminsModule {}