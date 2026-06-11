import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

function buildDataSourceOptions(): DataSourceOptions {
  const base: DataSourceOptions = {
    type: 'postgres',
    entities: [path.join(__dirname, '../**/*.entity.ts')],
    migrations: [path.join(__dirname, './migrations/*.{ts,js}')],
    synchronize: false,
    logging: process.env.NODE_ENV === 'development',
  };

  if (process.env.DATABASE_URL) {
    return {
      ...base,
      url: process.env.DATABASE_URL,
      ssl:
        process.env.DB_SSL === 'true'
          ? {
              rejectUnauthorized:
                process.env.DB_SSL_IGNORE_UNAUTHORIZED !== 'true',
            }
          : false,
    };
  }

  return {
    ...base,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'budget_manager_dev',
    ssl:
      process.env.DB_SSL === 'true'
        ? {
            rejectUnauthorized:
              process.env.DB_SSL_IGNORE_UNAUTHORIZED !== 'true',
          }
        : false,
  };
}

export const dataSourceOptions = buildDataSourceOptions();

export const dataSource = new DataSource(dataSourceOptions);
