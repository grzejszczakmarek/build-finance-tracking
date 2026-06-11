import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
// @ts-ignore
import request from 'supertest';

import { configuration } from '../src/config/configuration';
import { ProjectEntity } from '../src/projects/entities/project.entity';
import { ExpenseEntity } from '../src/expenses/entities/expense.entity';
import { CategoryEntity } from '../src/categories/entities/category.entity';

import { AuthModule } from '../src/auth/auth.module';
import { ProjectsModule } from '../src/projects/projects.module';
import { ExpensesModule } from '../src/expenses/expenses.module';
import { CategoriesModule } from '../src/categories/categories.module';

import { JwtAuthGuard } from '../src/common/guards/jwt.guard';
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { AllExceptionsFilter } from '../src/common/exceptions/exception.filter';
import {UserEntity} from "../src/auth/entities/user.entity";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export async function createTestModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({
        type: 'sqljs',
        entities: [
          UserEntity,
          ProjectEntity,
          ExpenseEntity,
          CategoryEntity,
        ],
        synchronize: true,
      }),
      ConfigModule.forRoot({
        isGlobal: true,
        load: [configuration],
      }),
      JwtModule.register({
        secret: process.env.JWT_SECRET || 'change-me-in-production',
        signOptions: { expiresIn: '24h' },
        global: true,
      }),
      AuthModule,
      ProjectsModule,
      ExpensesModule,
      CategoriesModule,
    ],
    providers: [
      { provide: APP_GUARD, useClass: JwtAuthGuard },
      { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
      { provide: APP_FILTER, useClass: AllExceptionsFilter },
    ],
  }).compile();
}

export async function createApp(module?: TestingModule): Promise<INestApplication> {
  const testingModule = module || (await createTestModule());
  const app = testingModule.createNestApplication();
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
  return app;
}

export async function registerUser(
  app: INestApplication,
  email = 'test@example.com',
  username = 'testuser',
  password = 'Password@123',
  fullName?: string,
): Promise<AuthTokens> {
  const body: any = { email, username, password };
  if (fullName) body.fullName = fullName;

  const res = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send(body)
    .expect(201);

  return {
    accessToken: res.body.data.accessToken,
    refreshToken: res.body.data.refreshToken,
  };
}

export function getAuthHeader(tokens: AuthTokens): { Authorization: string } {
  return { Authorization: `Bearer ${tokens.accessToken}` };
}
