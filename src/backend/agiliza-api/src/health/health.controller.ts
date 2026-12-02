import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Connection } from 'mongoose';
import { DataSource } from 'typeorm';
import { Public } from '../common/decorators/public.decorator.js';

export type EstadoSaude = { status: 'ok'; mysql: 'ok'; mongodb: 'ok' };

// Mongoose: 1 = conectado.
const MONGO_CONECTADO = 1;

@ApiTags('Saúde')
@Controller('health')
export class HealthController {
  constructor(
    private readonly dataSource: DataSource,
    @InjectConnection() private readonly mongo: Connection,
  ) {}

  @Get()
  @Public()
  @SkipThrottle()
  @ApiOperation({ summary: 'Verifica se a API e os bancos estão respondendo' })
  async verificar(): Promise<EstadoSaude> {
    const [mysqlOk, mongoOk] = await Promise.all([this.mysqlResponde(), this.mongoConectado()]);
    if (!mysqlOk || !mongoOk) {
      throw new ServiceUnavailableException({
        status: 'erro',
        mysql: mysqlOk ? 'ok' : 'erro',
        mongodb: mongoOk ? 'ok' : 'erro',
      });
    }
    return { status: 'ok', mysql: 'ok', mongodb: 'ok' };
  }

  private async mysqlResponde(): Promise<boolean> {
    try {
      await this.dataSource.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }

  private mongoConectado(): boolean {
    return this.mongo.readyState === MONGO_CONECTADO;
  }
}
