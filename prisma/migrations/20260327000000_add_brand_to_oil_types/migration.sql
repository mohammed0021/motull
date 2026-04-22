/*
  Warnings:

  - Added the required column `brand` to the `OilType` table without a default value. This is not possible if the table is not empty.
  - Added the required column `oilBrands` to the `Settings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `defaultOilBrand` to the `Settings` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_OilType" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "brand" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "priceIQD" REAL NOT NULL DEFAULT 0
);

INSERT INTO "new_OilType" ("id", "brand", "name", "priceIQD")
SELECT "id", 'Motul', "name", "priceIQD" FROM "OilType";

DROP TABLE "OilType";
ALTER TABLE "new_OilType" RENAME TO "OilType";
CREATE UNIQUE INDEX "OilType_brand_name_key" ON "OilType"("brand", "name");

CREATE TABLE "new_Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "shopName" TEXT NOT NULL DEFAULT 'Motul',
    "defaultServiceFeeIQD" REAL NOT NULL DEFAULT 5000,
    "oilBrands" TEXT NOT NULL DEFAULT 'Motul',
    "defaultOilBrand" TEXT NOT NULL DEFAULT 'Motul'
);

INSERT INTO "new_Settings" ("id", "shopName", "defaultServiceFeeIQD", "oilBrands", "defaultOilBrand")
SELECT "id", "shopName", "defaultServiceFeeIQD", 'Motul', 'Motul' FROM "Settings";

DROP TABLE "Settings";
ALTER TABLE "new_Settings" RENAME TO "Settings";

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
