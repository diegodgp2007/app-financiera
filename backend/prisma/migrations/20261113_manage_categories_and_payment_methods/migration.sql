PRAGMA defer_foreign_keys=ON;

CREATE TABLE "payment_methods" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "account_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "is_archived" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "payment_methods_account_id_name_key" ON "payment_methods"("account_id", "name");

CREATE TABLE "new_transactions" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "account_id" TEXT NOT NULL,
  "category_id" TEXT NOT NULL,
  "kind" TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
  "amount_cop" INTEGER NOT NULL CHECK (amount_cop > 0),
  "occurred_on" TEXT NOT NULL,
  "description" TEXT,
  "payment_method" TEXT,
  "created_at" TEXT NOT NULL DEFAULT (datetime('now')),
  "updated_at" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_transactions" (
  "id", "account_id", "category_id", "kind", "amount_cop", "occurred_on",
  "description", "payment_method", "created_at", "updated_at"
)
SELECT
  "id", "account_id", "category_id", "kind", "amount_cop", "occurred_on",
  "description", "payment_method", "created_at", "updated_at"
FROM "transactions";
DROP TABLE "transactions";
ALTER TABLE "new_transactions" RENAME TO "transactions";
CREATE INDEX "transactions_account_date" ON "transactions"("account_id", "occurred_on" DESC);
CREATE INDEX "transactions_account_category_date" ON "transactions"("account_id", "category_id", "occurred_on" DESC);
