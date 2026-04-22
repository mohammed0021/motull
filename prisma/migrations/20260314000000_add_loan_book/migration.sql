-- CreateTable
CREATE TABLE "LoanEntry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "direction" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "title" TEXT NOT NULL,
    "counterpartyName" TEXT NOT NULL,
    "counterpartyPhone" TEXT,
    "carId" INTEGER,
    "amountIQD" REAL NOT NULL DEFAULT 0,
    "amountUSD" REAL NOT NULL DEFAULT 0,
    "paidIQD" REAL NOT NULL DEFAULT 0,
    "paidUSD" REAL NOT NULL DEFAULT 0,
    "remainingIQD" REAL NOT NULL DEFAULT 0,
    "remainingUSD" REAL NOT NULL DEFAULT 0,
    "loanDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueDate" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "LoanEntry_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LoanPayment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "loanEntryId" INTEGER NOT NULL,
    "amountIQD" REAL NOT NULL DEFAULT 0,
    "amountUSD" REAL NOT NULL DEFAULT 0,
    "paidAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LoanPayment_loanEntryId_fkey" FOREIGN KEY ("loanEntryId") REFERENCES "LoanEntry" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "LoanEntry_status_idx" ON "LoanEntry"("status");

-- CreateIndex
CREATE INDEX "LoanEntry_direction_idx" ON "LoanEntry"("direction");

-- CreateIndex
CREATE INDEX "LoanEntry_loanDate_idx" ON "LoanEntry"("loanDate");

-- CreateIndex
CREATE INDEX "LoanEntry_dueDate_idx" ON "LoanEntry"("dueDate");

-- CreateIndex
CREATE INDEX "LoanPayment_loanEntryId_idx" ON "LoanPayment"("loanEntryId");

-- CreateIndex
CREATE INDEX "LoanPayment_paidAt_idx" ON "LoanPayment"("paidAt");
