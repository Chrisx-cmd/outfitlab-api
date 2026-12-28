import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validateEnv } from '../config/env.validation';
import { buildDatabaseOptions } from './database.options';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => buildDatabaseOptions(validateEnv(process.env)),
    }),
  ],
})
export class DatabaseModule {}
