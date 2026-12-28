import { join } from 'path';
import { DataSourceOptions } from 'typeorm';
import { EnvironmentVariables } from '../config/env.validation';

export function buildDatabaseOptions(
  env: EnvironmentVariables,
): DataSourceOptions {
  const isTest = env.NODE_ENV === 'test';

  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: isTest ? env.DB_TEST_NAME : env.DB_NAME,
    entities: [join(__dirname, '..', '**', '*.entity{.ts,.js}')],
    migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
    migrationsRun: isTest,
    synchronize: false,
    uuidExtension: 'pgcrypto',
  };
}
