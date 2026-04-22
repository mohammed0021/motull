import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./database.db"
  })
});

async function main() {
  // Seed Oil Types with default prices
  const oilTypes = [
    { brand: "Motul", name: "0W16", priceIQD: 25000 },
    { brand: "Motul", name: "0W20", priceIQD: 28000 },
    { brand: "Motul", name: "5W20", priceIQD: 22000 },
    { brand: "Motul", name: "5W30", priceIQD: 20000 },
    { brand: "Motul", name: "5W40", priceIQD: 22000 },
    { brand: "Motul", name: "10W30", priceIQD: 18000 },
    { brand: "Motul", name: "10W40", priceIQD: 18000 },
    { brand: "Motul", name: "15W40", priceIQD: 15000 },
    { brand: "Motul", name: "20W50", priceIQD: 15000 },
    { brand: "Motul", name: "50", priceIQD: 12000 }
  ];

  for (const ot of oilTypes) {
    await prisma.oilType.upsert({
      where: { brand_name: { brand: ot.brand, name: ot.name } },
      update: { priceIQD: ot.priceIQD },
      create: ot
    });
  }

  // Seed default settings
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      shopName: "Motul",
      defaultServiceFeeIQD: 5000,
      oilBrands: "Motul",
      defaultOilBrand: "Motul"
    }
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
