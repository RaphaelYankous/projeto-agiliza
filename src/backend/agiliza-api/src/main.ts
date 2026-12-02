import './fuso-horario.js';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerDocumentOptions, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { configurarApp } from './app.setup.js';

const emProducao = process.env.NODE_ENV === 'production';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
  });

  configurarApp(app);
  app.enableShutdownHooks();

  // Atrás de um proxy (Nginx, Render, Railway...) o IP real vem no
  // X-Forwarded-For; sem isso o rate limit veria todo mundo como o proxy.
  if (process.env.TRUST_PROXY) {
    app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
  }

  // A CSP padrão do helmet bloqueia o Swagger UI, que só existe fora de produção.
  app.use(helmet({ contentSecurityPolicy: emProducao ? undefined : false }));

  const origensPermitidas = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origem) => origem.trim());
  app.enableCors({ origin: origensPermitidas, exposedHeaders: ['X-Total-Count'] });

  if (!emProducao) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Agiliza API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const swaggerOptions: SwaggerDocumentOptions = {
      operationIdFactory: (_controllerKey: string, methodKey: string) => methodKey,
    };

    const documentFactory = () => SwaggerModule.createDocument(app, swaggerConfig, swaggerOptions);

    SwaggerModule.setup('swagger', app, documentFactory, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
