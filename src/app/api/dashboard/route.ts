import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [
      totalCars,
      totalServices,
      monthlyServices,
      recentServices,
      monthlyRevenueAgg,
      yearlyRevenueAgg
    ] = await Promise.all([
      prisma.car.count(),
      prisma.service.count(),
      prisma.service.count({
        where: { oilChangeDate: { gte: startOfMonth } }
      }),
      prisma.service.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { car: true, oilType: true }
      }),
      prisma.service.aggregate({
        where: { oilChangeDate: { gte: startOfMonth } },
        _sum: { totalPriceIQD: true }
      }),
      prisma.service.aggregate({
        where: { oilChangeDate: { gte: startOfYear } },
        _sum: { totalPriceIQD: true }
      })
    ]);

    return NextResponse.json({
      totalCars,
      totalServices,
      monthlyServices,
      monthlyRevenueIQD: monthlyRevenueAgg._sum.totalPriceIQD ?? 0,
      yearlyRevenueIQD: yearlyRevenueAgg._sum.totalPriceIQD ?? 0,
      recentServices
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
