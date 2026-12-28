import 'dotenv/config';
import { DataSource } from 'typeorm';
import { validateEnv } from '../config/env.validation';
import { buildDatabaseOptions } from './database.options';

export default new DataSource(buildDatabaseOptions(validateEnv(process.env)));
