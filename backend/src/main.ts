import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true, // 🔽 IMPORTANTE para webhooks do Stripe
  });

  // ✅ HABILITE E CONFIGURE CORS (Adicione estas linhas)
  app.enableCors({
    origin: 'http://localhost:3000', // URL do seu frontend Next.js
    credentials: true, // Permitir cookies/auth
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'stripe-signature'], // 🔽 ADICIONE 'stripe-signature'
  });

  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3001);
}
bootstrap();
