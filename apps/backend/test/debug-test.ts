import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
// @ts-ignore
import request from 'supertest';
import { configuration } from '../src/config/configuration';

import { AuthModule } from '../src/auth/auth.module';

import { JwtAuthGuard } from '../src/common/guards/jwt.guard';
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { AllExceptionsFilter } from '../src/common/exceptions/exception.filter';

async function debug() {
  const module = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({
        type: 'sqljs',
        entities: [__dirname + '/../dist/**/*.entity.js'],
        synchronize: true,
      }),
      ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
      JwtModule.register({
        secret: 'change-me-in-production',
        signOptions: { expiresIn: '24h' },
        global: true,
      }),
      AuthModule,
    ],
    providers: [
      { provide: APP_GUARD, useClass: JwtAuthGuard },
      { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
      { provide: APP_FILTER, useClass: AllExceptionsFilter },
    ],
  }).compile();

  const app = module.createNestApplication();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  await app.init();

  const res = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send({ email: 'test@example.com', username: 'testuser', password: 'Password@123' });

  console.log('STATUS:', res.status);
  console.log('BODY:', JSON.stringify(res.body, null, 2));

  await app.close();
}

debug().catch(e => {
  console.error('ERROR:', e.message);
  console.error(e.stack);
});
