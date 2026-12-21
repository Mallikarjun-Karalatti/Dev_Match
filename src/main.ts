import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe());
  app.getHttpAdapter().getInstance().use(express.static(join(process.cwd(), 'public')));
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
