import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: process.env.NODE_ENV === 'production' 
      ? ['error', 'warn'] // Only log errors and warnings in production
      : ['log', 'error', 'warn', 'debug', 'verbose'], // Log everything in development
  });

  const logger = new Logger('Bootstrap');
  const port = process.env.PORT ?? 3001;
  const isDevelopment = process.env.NODE_ENV !== 'production';

  // Enable validation pipes for DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are sent
      transform: true, // Automatically transform payloads to DTO instances
    }),
  );

  // Enable CORS for Next.js frontend
  app.enableCors({
    origin: 'http://localhost:3000', // Fixed: added http:// protocol
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  await app.listen(port);
  
  if (isDevelopment) {
    logger.log(`Application is running on: http://localhost:${port}`);
    logger.debug(`Environment: ${process.env.NODE_ENV || 'development'}`);
  } else {
    logger.log(`Application started on port ${port}`);
  }
}
bootstrap();
