import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { closeDatabase, initializeDatabase, prisma } from './prisma.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const accountId = 'personal-default';

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

function normalizedName(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function nameError(name) {
  return !name || name.length > 60 ? 'El nombre debe tener entre 1 y 60 caracteres.' : null;
}

function isUniqueConstraint(error) {
  return error?.code === 'P2002';
}

function sendUniqueError(res, error) {
  if (!isUniqueConstraint(error)) throw error;
  return res.status(409).json({ error: 'Ya existe una opción con ese nombre.' });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'API financiera funcionando' });
});

app.get('/api/categories', async (req, res) => {
  const includeArchived = req.query.includeArchived === 'true';
  const categories = await prisma.category.findMany({
    where: { accountId, ...(includeArchived ? {} : { isArchived: 0 }) },
    select: { id: true, name: true, kind: true, isArchived: true },
    orderBy: [{ kind: 'asc' }, { name: 'asc' }],
  });
  res.json(categories);
});

app.post('/api/categories', async (req, res) => {
  const name = normalizedName(req.body?.name);
  const { kind } = req.body ?? {};
  if (nameError(name)) return res.status(400).json({ error: nameError(name) });
  if (!['income', 'expense'].includes(kind)) return res.status(400).json({ error: 'Selecciona ingreso o gasto para la categoría.' });
  try {
    const category = await prisma.category.create({
      data: { id: randomUUID(), accountId, name, kind },
      select: { id: true, name: true, kind: true, isArchived: true },
    });
    return res.status(201).json(category);
  } catch (error) {
    if (isUniqueConstraint(error)) return res.status(409).json({ error: 'Ya existe una categoría con ese nombre y tipo.' });
    throw error;
  }
});

app.put('/api/categories/:id', async (req, res) => {
  const name = normalizedName(req.body?.name);
  if (nameError(name)) return res.status(400).json({ error: nameError(name) });
  try {
    const result = await prisma.category.updateMany({
      where: { id: req.params.id, accountId, isArchived: 0 },
      data: { name },
    });
    if (!result.count) return res.status(404).json({ error: 'No se encontró la categoría.' });
    const category = await prisma.category.findUnique({ where: { id: req.params.id }, select: { id: true, name: true } });
    return res.json(category);
  } catch (error) {
    if (isUniqueConstraint(error)) return res.status(409).json({ error: 'Ya existe una categoría con ese nombre y tipo.' });
    throw error;
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  const result = await prisma.category.updateMany({
    where: { id: req.params.id, accountId, isArchived: 0 },
    data: { isArchived: 1 },
  });
  if (!result.count) return res.status(404).json({ error: 'No se encontró la categoría.' });
  return res.status(204).end();
});

app.patch('/api/categories/:id/restore', async (req, res) => {
  try {
    const result = await prisma.category.updateMany({
      where: { id: req.params.id, accountId, isArchived: 1 },
      data: { isArchived: 0 },
    });
    if (!result.count) return res.status(404).json({ error: 'No se encontró la categoría archivada.' });
    return res.status(204).end();
  } catch (error) {
    if (isUniqueConstraint(error)) return res.status(409).json({ error: 'Ya existe una categoría con ese nombre y tipo.' });
    throw error;
  }
});

app.get('/api/payment-methods', async (req, res) => {
  const includeArchived = req.query.includeArchived === 'true';
  const methods = await prisma.paymentMethod.findMany({
    where: { accountId, ...(includeArchived ? {} : { isArchived: 0 }) },
    select: { id: true, name: true, isArchived: true },
    orderBy: { name: 'asc' },
  });
  res.json(methods);
});

app.post('/api/payment-methods', async (req, res) => {
  const name = normalizedName(req.body?.name);
  if (nameError(name)) return res.status(400).json({ error: nameError(name) });
  try {
    const method = await prisma.paymentMethod.create({
      data: { id: randomUUID(), accountId, name },
      select: { id: true, name: true, isArchived: true },
    });
    return res.status(201).json(method);
  } catch (error) {
    if (isUniqueConstraint(error)) return res.status(409).json({ error: 'Ya existe un medio de pago con ese nombre.' });
    throw error;
  }
});

app.put('/api/payment-methods/:id', async (req, res) => {
  const name = normalizedName(req.body?.name);
  if (nameError(name)) return res.status(400).json({ error: nameError(name) });
  try {
    const result = await prisma.paymentMethod.updateMany({
      where: { id: req.params.id, accountId, isArchived: 0 },
      data: { name },
    });
    if (!result.count) return res.status(404).json({ error: 'No se encontró el medio de pago.' });
    const method = await prisma.paymentMethod.findUnique({ where: { id: req.params.id }, select: { id: true, name: true } });
    return res.json(method);
  } catch (error) {
    if (isUniqueConstraint(error)) return res.status(409).json({ error: 'Ya existe un medio de pago con ese nombre.' });
    throw error;
  }
});

app.delete('/api/payment-methods/:id', async (req, res) => {
  const result = await prisma.paymentMethod.updateMany({
    where: { id: req.params.id, accountId, isArchived: 0 },
    data: { isArchived: 1 },
  });
  if (!result.count) return res.status(404).json({ error: 'No se encontró el medio de pago.' });
  return res.status(204).end();
});

app.patch('/api/payment-methods/:id/restore', async (req, res) => {
  try {
    const result = await prisma.paymentMethod.updateMany({
      where: { id: req.params.id, accountId, isArchived: 1 },
      data: { isArchived: 0 },
    });
    if (!result.count) return res.status(404).json({ error: 'No se encontró el medio de pago archivado.' });
    return res.status(204).end();
  } catch (error) {
    if (isUniqueConstraint(error)) return res.status(409).json({ error: 'Ya existe un medio de pago con ese nombre.' });
    throw error;
  }
});

app.get('/api/transactions', async (req, res) => {
  const { from, to, categoryId, kind } = req.query;
  const occurredOn = {};
  if (from) occurredOn.gte = String(from);
  if (to) occurredOn.lte = String(to);
  const transactions = await prisma.transaction.findMany({
    where: {
      accountId,
      ...(Object.keys(occurredOn).length ? { occurredOn } : {}),
      ...(categoryId ? { categoryId: String(categoryId) } : {}),
      ...(kind === 'income' || kind === 'expense' ? { kind } : {}),
    },
    include: { category: { select: { name: true } } },
    orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }],
  });
  res.json(transactions.map(({ amountCop, occurredOn: date, category, ...transaction }) => ({
    id: transaction.id,
    kind: transaction.kind,
    amount: amountCop,
    date,
    categoryId: transaction.categoryId,
    categoryName: category.name,
    description: transaction.description,
    paymentMethod: transaction.paymentMethod,
  })));
});

async function validateTransaction(body, { allowedArchivedPaymentMethod = null } = {}) {
  const { kind, amount, date, categoryId, description, paymentMethod } = body ?? {};
  if (!['income', 'expense'].includes(kind)) return 'Selecciona ingreso o gasto.';
  if (!Number.isSafeInteger(amount) || amount <= 0) return 'El valor debe ser un entero positivo en COP.';
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return 'La fecha no es válida.';
  if (typeof categoryId !== 'string') return 'Selecciona una categoría.';
  if (description != null && typeof description !== 'string') return 'La descripción no es válida.';
  if (paymentMethod != null && paymentMethod !== '') {
    if (typeof paymentMethod !== 'string') return 'El medio de pago no es válido.';
    const method = await prisma.paymentMethod.findFirst({ where: { id: paymentMethod, accountId, isArchived: 0 } });
    if (!method && paymentMethod !== allowedArchivedPaymentMethod) return 'El medio de pago no es válido.';
  }
  const category = await prisma.category.findFirst({ where: { id: categoryId, accountId, kind, isArchived: 0 } });
  if (!category) return 'La categoría no corresponde al tipo de movimiento.';
  return null;
}

app.post('/api/transactions', async (req, res) => {
  const validationError = await validateTransaction(req.body);
  if (validationError) return res.status(400).json({ error: validationError });
  const { kind, amount, date, categoryId, description, paymentMethod } = req.body;
  const transaction = await prisma.transaction.create({
    data: {
      id: randomUUID(), accountId, categoryId, kind, amountCop: amount,
      occurredOn: date, description: description?.trim() || null, paymentMethod: paymentMethod || null,
    },
    select: { id: true },
  });
  return res.status(201).json(transaction);
});

app.put('/api/transactions/:id', async (req, res) => {
  const current = await prisma.transaction.findFirst({
    where: { id: req.params.id, accountId },
    select: { paymentMethod: true },
  });
  if (!current) return res.status(404).json({ error: 'No se encontró el movimiento.' });
  const validationError = await validateTransaction(req.body, {
    allowedArchivedPaymentMethod: current.paymentMethod,
  });
  if (validationError) return res.status(400).json({ error: validationError });
  const { kind, amount, date, categoryId, description, paymentMethod } = req.body;
  await prisma.transaction.update({
    where: { id: req.params.id },
    data: {
      categoryId, kind, amountCop: amount, occurredOn: date,
      description: description?.trim() || null, paymentMethod: paymentMethod || null,
      updatedAt: new Date().toISOString(),
    },
  });
  return res.json({ id: req.params.id });
});

app.delete('/api/transactions/:id', async (req, res) => {
  const result = await prisma.transaction.deleteMany({ where: { id: req.params.id, accountId } });
  if (!result.count) return res.status(404).json({ error: 'No se encontró el movimiento.' });
  return res.status(204).end();
});

app.get('/api/budgets', async (req, res) => {
  const year = Number(req.query.year);
  const month = Number(req.query.month);
  if (!Number.isInteger(year) || year < 2000 || year > 2100 || !Number.isInteger(month) || month < 1 || month > 12) {
    return res.status(400).json({ error: 'Selecciona un mes válido.' });
  }
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const end = `${year}-${String(month).padStart(2, '0')}-${String(new Date(Date.UTC(year, month, 0)).getUTCDate()).padStart(2, '0')}`;
  const [categories, budgets, expenses] = await Promise.all([
    prisma.category.findMany({ where: { accountId, kind: 'expense', isArchived: 0 }, orderBy: { name: 'asc' } }),
    prisma.budget.findMany({ where: { accountId, year, month } }),
    prisma.transaction.findMany({ where: { accountId, kind: 'expense', occurredOn: { gte: start, lte: end } }, select: { categoryId: true, amountCop: true } }),
  ]);
  const budgetByCategory = new Map(budgets.map((item) => [item.categoryId, item]));
  const spentByCategory = new Map();
  for (const item of expenses) spentByCategory.set(item.categoryId, (spentByCategory.get(item.categoryId) ?? 0) + item.amountCop);
  return res.json(categories.map((category) => ({
    id: budgetByCategory.get(category.id)?.id ?? null,
    categoryId: category.id,
    categoryName: category.name,
    amount: budgetByCategory.get(category.id)?.amountCop ?? null,
    spent: spentByCategory.get(category.id) ?? 0,
  })));
});

app.post('/api/budgets', async (req, res) => {
  const { categoryId, year, month, amount } = req.body ?? {};
  if (typeof categoryId !== 'string' || !Number.isInteger(year) || year < 2000 || year > 2100 || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isSafeInteger(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Indica una categoría, un mes y un presupuesto entero positivo en COP.' });
  }
  const category = await prisma.category.findFirst({ where: { id: categoryId, accountId, kind: 'expense', isArchived: 0 } });
  if (!category) return res.status(400).json({ error: 'La categoría de gasto seleccionada no es válida.' });
  const budget = await prisma.budget.upsert({
    where: { accountId_categoryId_year_month: { accountId, categoryId, year, month } },
    update: { amountCop: amount, updatedAt: new Date().toISOString() },
    create: { id: randomUUID(), accountId, categoryId, year, month, amountCop: amount },
  });
  return res.json({ id: budget.id, categoryId, year, month, amount: budget.amountCop });
});

app.delete('/api/budgets/:id', async (req, res) => {
  const result = await prisma.budget.deleteMany({ where: { id: req.params.id, accountId } });
  if (!result.count) return res.status(404).json({ error: 'No se encontró el presupuesto.' });
  return res.status(204).end();
});

app.get('/api/reports/summary', async (req, res) => {
  const period = req.query.period;
  const date = typeof req.query.date === 'string' ? req.query.date : '';
  if (period !== 'weekly' && period !== 'monthly') {
    return res.status(400).json({ error: 'El periodo debe ser weekly o monthly.' });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Indica una fecha válida en formato AAAA-MM-DD.' });
  }
  const [year, month, day] = date.split('-').map(Number);
  const referenceDate = new Date(Date.UTC(year, month - 1, day));
  if (referenceDate.getUTCFullYear() !== year || referenceDate.getUTCMonth() !== month - 1 || referenceDate.getUTCDate() !== day) {
    return res.status(400).json({ error: 'La fecha indicada no existe.' });
  }

  let startDate;
  let endDate;
  if (period === 'weekly') {
    const daysSinceMonday = (referenceDate.getUTCDay() + 6) % 7;
    startDate = new Date(referenceDate);
    startDate.setUTCDate(referenceDate.getUTCDate() - daysSinceMonday);
    endDate = new Date(startDate);
    endDate.setUTCDate(startDate.getUTCDate() + 6);
  } else {
    startDate = new Date(Date.UTC(year, month - 1, 1));
    endDate = new Date(Date.UTC(year, month, 0));
  }
  const from = startDate.toISOString().slice(0, 10);
  const to = endDate.toISOString().slice(0, 10);
  const transactions = await prisma.transaction.findMany({
    where: { accountId, occurredOn: { gte: from, lte: to } },
    select: {
      kind: true,
      amountCop: true,
      categoryId: true,
      category: { select: { name: true } },
    },
  });

  let income = 0;
  let expenses = 0;
  const expensesByCategory = new Map();
  for (const transaction of transactions) {
    if (transaction.kind === 'income') {
      income += transaction.amountCop;
    } else if (transaction.kind === 'expense') {
      expenses += transaction.amountCop;
      const current = expensesByCategory.get(transaction.categoryId) ?? {
        categoryId: transaction.categoryId,
        categoryName: transaction.category.name,
        amount: 0,
      };
      current.amount += transaction.amountCop;
      expensesByCategory.set(transaction.categoryId, current);
    }
  }

  return res.json({
    period,
    from,
    to,
    income,
    expenses,
    balance: income - expenses,
    expensesByCategory: [...expensesByCategory.values()].sort((a, b) => b.amount - a.amount),
  });
});

await initializeDatabase();

app.listen(port, () => {
  console.log(`API disponible en http://localhost:${port}`);
  console.log('Base SQLite lista con Prisma.');
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await closeDatabase();
    process.exit(0);
  });
}
