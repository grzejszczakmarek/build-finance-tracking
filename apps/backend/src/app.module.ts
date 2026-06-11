import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';

// Configuration
import { configuration } from './config/configuration';

// Modules
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { ExpensesModule } from './expenses/expenses.module';
import { CategoriesModule } from './categories/categories.module';

// Guards, Interceptors, Filters
import { JwtAuthGuard } from './common/guards/jwt.guard';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/exceptions/exception.filter';

// Entities
import { UserEntity } from './common/entities/user.entity';
import { ProjectEntity } from './projects/entities/project.entity';
import { ExpenseEntity } from './expenses/entities/expense.entity';
import { EventEntity } from './common/entities/event.entity';
import { CategoryEntity } from './categories/entities/category.entity';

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
          entities: [
            UserEntity,
            ProjectEntity,
            ExpenseEntity,
            EventEntity,
            CategoryEntity,
          ],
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
