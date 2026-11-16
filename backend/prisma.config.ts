/// <reference types="node" />

import 'dotenv/config';
import { resolve } from 'node:path';
import { defineConfig } from 'prisma/config';

const databaseUrl = process.env.DATABASE_URL
  ?? (process.env.DATABASE_PATH
    ? `file:${resolve(process.env.DATABASE_PATH).replaceAll('\\', '/')}`
    : 'file:./data/finanzas.sqlite');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: databaseUrl },
});
