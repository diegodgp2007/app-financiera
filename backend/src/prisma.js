import 'dotenv/config';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from './generated/prisma/client.ts';

const databasePath = resolve(process.env.DATABASE_PATH ?? './data/finanzas.sqlite');
mkdirSync(dirname(databasePath), { recursive: true });

const databaseUrl = process.env.DATABASE_URL
  ?? (process.env.DATABASE_PATH ? `file:${databasePath.replaceAll('\\', '/')}` : 'file:./data/finanzas.sqlite');
const adapter = new PrismaBetterSqlite3({ url: databaseUrl });
export const prisma = new PrismaClient({ adapter });

const accountId = 'personal-default';

export async function initializeDatabase() {
  await prisma.account.upsert({
    where: { id: accountId },
    update: {},
    create: { id: accountId, name: 'Personal' },
  });

  const categories = [
    ['expense-food', 'Alimentación', 'expense'],
    ['expense-transport', 'Transporte', 'expense'],
    ['expense-housing', 'Vivienda', 'expense'],
    ['expense-health', 'Salud', 'expense'],
    ['expense-services', 'Servicios', 'expense'],
    ['expense-other', 'Otros', 'expense'],
    ['income-salary', 'Salario', 'income'],
    ['income-business', 'Negocio', 'income'],
    ['income-investments', 'Inversiones', 'income'],
    ['income-other', 'Otros', 'income'],
  ];
  for (const [id, name, kind] of categories) {
    await prisma.category.upsert({
      where: { id },
      update: {},
      create: { id, accountId, name, kind },
    });
  }

  for (const [id, name] of [
    ['cash', 'Efectivo'],
    ['card', 'Tarjeta'],
    ['transfer', 'Transferencia'],
    ['other', 'Otro'],
  ]) {
    await prisma.paymentMethod.upsert({
      where: { id },
      update: {},
      create: { id, accountId, name },
    });
  }
}

export async function closeDatabase() {
  await prisma.$disconnect();
}
