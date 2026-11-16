CREATE TABLE "accounts" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'COP',
  "created_at" TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE "categories" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "account_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "kind" TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
  "color" TEXT,
  "is_archived" INTEGER NOT NULL DEFAULT 0 CHECK (is_archived IN (0, 1)),
  "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "categories_account_id_name_kind_key" ON "categories"("account_id", "name", "kind");

CREATE TABLE "transactions" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "account_id" TEXT NOT NULL,
  "category_id" TEXT NOT NULL,
  "kind" TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
  "amount_cop" INTEGER NOT NULL CHECK (amount_cop > 0),
  "occurred_on" TEXT NOT NULL,
  "description" TEXT,
  "payment_method" TEXT CHECK (payment_method IN ('cash', 'card', 'transfer', 'other')),
  "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
  "updated_at" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "transactions_account_date" ON "transactions"("account_id", "occurred_on" DESC);
CREATE INDEX "transactions_account_category_date" ON "transactions"("account_id", "category_id", "occurred_on" DESC);

CREATE TABLE "budgets" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "account_id" TEXT NOT NULL,
  "category_id" TEXT NOT NULL,
  "year" INTEGER NOT NULL,
  "month" INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  "amount_cop" INTEGER NOT NULL CHECK (amount_cop > 0),
  "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
  "updated_at" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "budgets_account_id_category_id_year_month_key" ON "budgets"("account_id", "category_id", "year", "month");
