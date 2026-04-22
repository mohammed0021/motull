-- CreateTable
CREATE TABLE "Car" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "plateNumber" TEXT NOT NULL,
    "ownerName" TEXT,
    "phone" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "OilType" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "priceIQD" REAL NOT NULL DEFAULT 0,
    "priceUSD" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "Service" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "carId" INTEGER NOT NULL,
    "oilTypeId" INTEGER NOT NULL,
    "currentKilometers" INTEGER NOT NULL,
    "nextKilometers" INTEGER NOT NULL,
    "oilLevel" TEXT NOT NULL DEFAULT 'Full',
    "oilChangeDate" DATETIME NOT NULL,
    "oilFilterChanged" BOOLEAN NOT NULL DEFAULT false,
    "serviceFeeIQD" REAL NOT NULL DEFAULT 0,
    "serviceFeeUSD" REAL NOT NULL DEFAULT 0,
    "totalPriceIQD" REAL NOT NULL DEFAULT 0,
    "totalPriceUSD" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Service_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Service_oilTypeId_fkey" FOREIGN KEY ("oilTypeId") REFERENCES "OilType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ZakatRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "year" INTEGER NOT NULL,
    "totalRevenueIQD" REAL NOT NULL DEFAULT 0,
    "totalRevenueUSD" REAL NOT NULL DEFAULT 0,
    "zakatAmountIQD" REAL NOT NULL DEFAULT 0,
    "zakatAmountUSD" REAL NOT NULL DEFAULT 0,
    "calculatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "shopName" TEXT NOT NULL DEFAULT 'Motul',
    "defaultServiceFeeIQD" REAL NOT NULL DEFAULT 5000,
    "defaultServiceFeeUSD" REAL NOT NULL DEFAULT 3
);

-- CreateIndex
CREATE UNIQUE INDEX "Car_plateNumber_key" ON "Car"("plateNumber");

-- CreateIndex
CREATE UNIQUE INDEX "OilType_name_key" ON "OilType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ZakatRecord_year_key" ON "ZakatRecord"("year");
