-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_accounts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'COP',
    "created_at" TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO "new_accounts" ("created_at", "currency", "id", "name") SELECT "created_at", "currency", "id", "name" FROM "accounts";
DROP TABLE "accounts";
ALTER TABLE "new_accounts" RENAME TO "accounts";
CREATE TABLE "new_budgets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "account_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL CHECK ("month" BETWEEN 1 AND 12),
    "amount_cop" INTEGER NOT NULL CHECK ("amount_cop" > 0),
    "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
    "updated_at" TEXT NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT "budgets_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "budgets_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_budgets" ("account_id", "amount_cop", "category_id", "created_at", "id", "month", "updated_at", "year") SELECT "account_id", "amount_cop", "category_id", "created_at", "id", "month", "updated_at", "year" FROM "budgets";
DROP TABLE "budgets";
ALTER TABLE "new_budgets" RENAME TO "budgets";
CREATE UNIQUE INDEX "budgets_account_id_category_id_year_month_key" ON "budgets"("account_id", "category_id", "year", "month");
CREATE TABLE "new_categories" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "account_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL CHECK ("kind" IN ('income', 'expense')),
    "color" TEXT,
    "is_archived" INTEGER NOT NULL DEFAULT 0 CHECK ("is_archived" IN (0, 1)),
    "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT "categories_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_categories" ("account_id", "color", "created_at", "id", "is_archived", "kind", "name") SELECT "account_id", "color", "created_at", "id", "is_archived", "kind", "name" FROM "categories";
DROP TABLE "categories";
ALTER TABLE "new_categories" RENAME TO "categories";
CREATE UNIQUE INDEX "categories_account_id_name_kind_key" ON "categories"("account_id", "name", "kind");
CREATE TABLE "new_payment_methods" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "account_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_archived" INTEGER NOT NULL DEFAULT 0 CHECK ("is_archived" IN (0, 1)),
    "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT "payment_methods_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_payment_methods" ("account_id", "created_at", "id", "is_archived", "name") SELECT "account_id", "created_at", "id", "is_archived", "name" FROM "payment_methods";
DROP TABLE "payment_methods";
ALTER TABLE "new_payment_methods" RENAME TO "payment_methods";
CREATE UNIQUE INDEX "payment_methods_account_id_name_key" ON "payment_methods"("account_id", "name");
CREATE TABLE "new_transactions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "account_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "kind" TEXT NOT NULL CHECK ("kind" IN ('income', 'expense')),
    "amount_cop" INTEGER NOT NULL CHECK ("amount_cop" > 0),
    "occurred_on" TEXT NOT NULL,
    "description" TEXT,
    "payment_method" TEXT,
    "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
    "updated_at" TEXT NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT "transactions_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "transactions_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_transactions" ("account_id", "amount_cop", "category_id", "created_at", "description", "id", "kind", "occurred_on", "payment_method", "updated_at") SELECT "account_id", "amount_cop", "category_id", "created_at", "description", "id", "kind", "occurred_on", "payment_method", "updated_at" FROM "transactions";
DROP TABLE "transactions";
ALTER TABLE "new_transactions" RENAME TO "transactions";
CREATE INDEX "transactions_account_date" ON "transactions"("account_id", "occurred_on" DESC);
CREATE INDEX "transactions_account_category_date" ON "transactions"("account_id", "category_id", "occurred_on" DESC);
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
