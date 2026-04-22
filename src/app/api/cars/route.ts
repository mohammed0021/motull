import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const carSchema = z.object({
  plateNumber: z.string().min(1),
  ownerName: z.string().min(1),
  phone: z.string().optional().default(""),
  carModel: z.string().optional().default(""),
  carColor: z.string().optional().default(""),
  notes: z.string().optional().default("")
});

// GET all cars with search
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where = search
      ? {
          OR: [
            { plateNumber: { contains: search } },
            { ownerName: { contains: search } },
            { phone: { contains: search } },
            { carModel: { contains: search } }
          ]
        }
      : {};

    const [cars, total] = await Promise.all([
      prisma.car.findMany({
        where,
        include: {
          services: {
            take: 1,
            orderBy: { oilChangeDate: "desc" },
            include: { oilType: true }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.car.count({ where })
    ]);

    return NextResponse.json({ cars, total, page, limit });
  } catch (error) {
    console.error("Cars GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cars" },
      { status: 500 }
    );
  }
}

// POST create car
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = carSchema.parse(body);

    const car = await prisma.car.create({ data });
    return NextResponse.json(car, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error("Cars POST error:", error);
    return NextResponse.json(
      { error: "Failed to create car" },
      { status: 500 }
    );
  }
}
