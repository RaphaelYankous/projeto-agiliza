import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { ARQUIVO_ENV } from '../arquivo-env.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dirname, '..', '..');

dotenv.config({
  path: path.resolve(root, ARQUIVO_ENV),
});

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: false,
  entities: [path.join(root, 'dist/**/*.entity.js')],
  migrations: [path.join(root, 'dist/db/migrations/**/*.js')],
  migrationsRun: false,
  migrationsTableName: 'migrations',
  migrationsTransactionMode: 'all',
});
