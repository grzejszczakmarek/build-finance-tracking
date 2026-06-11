import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe, HttpStatus } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/exceptions/exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
  });

  app.setGlobalPrefix('api');

  // Global middleware and pipes
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      errorHttpStatusCode: HttpStatus.BAD_REQUEST,
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Finance Tracker API')
    .setDescription(
      'Finance Tracker API - Multi-Architecture Backend',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'Bearer',
    )
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Projects', 'Project management endpoints')
    .addTag('Expenses', 'Expense tracking endpoints')
    .addTag('Baseline - Expenses', 'Baseline layered architecture')
    .addTag('Hexagonal - Expenses', 'Hexagonal Ports & Adapters architecture')
    .addTag('CQRS - Expenses', 'Command Query Responsibility Segregation')
    .addTag('Modular Monolith - Expenses', 'Modular Monolith with ProjectsFacade')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    useGlobalPrefix: false,
    swaggerOptions: {
      persistAuthorization: true,
      filter: true,
      showRequestHeaders: true,
      docExpansion: 'list',
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`╔════════════════════════════════════════════════════════════╗
║         Finance Tracker API - Server Started                ║
╠════════════════════════════════════════════════════════════╣
║ Environment: ${process.env.NODE_ENV || 'development'}
║ Port: ${port}
║ API Documentation: http://localhost:${port}/api/docs
╚════════════════════════════════════════════════════════════╝`);
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
