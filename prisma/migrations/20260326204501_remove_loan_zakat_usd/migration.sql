/*
  Warnings:

  - You are about to drop the `LoanEntry` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LoanPayment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ZakatRecord` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `priceUSD` on the `OilType` table. All the data in the column will be lost.
  - You are about to drop the column `serviceFeeUSD` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `totalPriceUSD` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `defaultServiceFeeUSD` on the `Settings` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "LoanEntry_dueDate_idx";

-- DropIndex
DROP INDEX "LoanEntry_loanDate_idx";

-- DropIndex
DROP INDEX "LoanEntry_direction_idx";

-- DropIndex
DROP INDEX "LoanEntry_status_idx";

-- DropIndex
DROP INDEX "LoanPayment_paidAt_idx";

-- DropIndex
DROP INDEX "LoanPayment_loanEntryId_idx";

-- DropIndex
DROP INDEX "ZakatRecord_year_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "LoanEntry";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "LoanPayment";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "ZakatRecord";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_OilType" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "priceIQD" REAL NOT NULL DEFAULT 0
);
INSERT INTO "new_OilType" ("id", "name", "priceIQD") SELECT "id", "name", "priceIQD" FROM "OilType";
DROP TABLE "OilType";
ALTER TABLE "new_OilType" RENAME TO "OilType";
CREATE UNIQUE INDEX "OilType_name_key" ON "OilType"("name");
CREATE TABLE "new_Service" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "carId" INTEGER NOT NULL,
    "oilTypeId" INTEGER NOT NULL,
    "currentKilometers" INTEGER NOT NULL,
    "nextKilometers" INTEGER NOT NULL,
    "oilLevel" TEXT NOT NULL DEFAULT 'Full',
    "oilChangeDate" DATETIME NOT NULL,
    "oilFilterChanged" BOOLEAN NOT NULL DEFAULT false,
    "serviceFeeIQD" REAL NOT NULL DEFAULT 0,
    "totalPriceIQD" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Service_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Service_oilTypeId_fkey" FOREIGN KEY ("oilTypeId") REFERENCES "OilType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Service" ("carId", "createdAt", "currentKilometers", "id", "nextKilometers", "notes", "oilChangeDate", "oilFilterChanged", "oilLevel", "oilTypeId", "serviceFeeIQD", "totalPriceIQD", "updatedAt") SELECT "carId", "createdAt", "currentKilometers", "id", "nextKilometers", "notes", "oilChangeDate", "oilFilterChanged", "oilLevel", "oilTypeId", "serviceFeeIQD", "totalPriceIQD", "updatedAt" FROM "Service";
DROP TABLE "Service";
ALTER TABLE "new_Service" RENAME TO "Service";
CREATE TABLE "new_Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "shopName" TEXT NOT NULL DEFAULT 'Motul',
    "defaultServiceFeeIQD" REAL NOT NULL DEFAULT 5000
);
INSERT INTO "new_Settings" ("defaultServiceFeeIQD", "id", "shopName") SELECT "defaultServiceFeeIQD", "id", "shopName" FROM "Settings";
DROP TABLE "Settings";
ALTER TABLE "new_Settings" RENAME TO "Settings";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
