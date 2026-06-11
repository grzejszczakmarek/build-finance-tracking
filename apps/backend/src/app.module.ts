import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';

import { configuration } from './config/configuration';

import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { ExpensesModule } from './expenses/expenses.module';
import { CategoriesModule } from './categories/categories.module';
import { EventsModule } from './events/events.module';
import { BaselineModule } from './architectures/baseline/baseline.module';
import { HexagonalModule } from './architectures/hexagonal/adapters/hexagonal.module';
import { CqrsArchModule } from './architectures/cqrs/cqrs.module';
import { ModularMonolithModule } from './architectures/modular-monolith/adapters/modular.module';

import { JwtAuthGuard } from './common/guards/jwt.guard';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/exceptions/exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get('database');
        const typeOrmConfig: any = {
          type: 'postgres',
          autoLoadEntities: true,
          synchronize: false,
          logging: configService.get('environment') === 'development',
        };

        if (dbConfig.url) {
          typeOrmConfig.url = dbConfig.url;
        } else {
          typeOrmConfig.host = dbConfig.host;
          typeOrmConfig.port = dbConfig.port;
          typeOrmConfig.username = dbConfig.username;
          typeOrmConfig.password = dbConfig.password;
          typeOrmConfig.database = dbConfig.database;
        }

        if (dbConfig.ssl) {
          typeOrmConfig.ssl = {
            rejectUnauthorized: !dbConfig.sslIgnoreUnauthorized,
          };
        }

        return typeOrmConfig;
      },
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('jwt.secret'),
        signOptions: { expiresIn: configService.get('jwt.expiry') },
      }),
      global: true,
    }),
    AuthModule,
    ProjectsModule,
    ExpensesModule,
    CategoriesModule,
    EventsModule,
    BaselineModule,
    HexagonalModule,
    CqrsArchModule,
    ModularMonolithModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule {}
