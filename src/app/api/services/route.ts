import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const serviceSchema = z.object({
  carId: z.number().optional(),
  plateNumber: z.string().optional(),
  ownerName: z.string().optional(),
  phone: z.string().optional().default(""),
  carModel: z.string().optional().default(""),
  carColor: z.string().optional().default(""),
  oilTypeId: z.number(),
  currentKilometers: z.number().min(0),
  nextKilometers: z.number().min(0),
  oilLevel: z.string().optional().default(""),
  oilChangeDate: z.string(),
  oilFilterChanged: z.boolean().default(false),
  serviceFeeIQD: z.number().default(0),
  totalPriceIQD: z.number().default(0),
  notes: z.string().optional().default("")
});

// GET all services with filters
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where = search
      ? {
          OR: [
            { car: { plateNumber: { contains: search } } },
            { car: { ownerName: { contains: search } } },
            { car: { phone: { contains: search } } }
          ]
        }
      : {};

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,
        include: { car: true, oilType: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.service.count({ where })
    ]);

    return NextResponse.json({ services, total, page, limit });
  } catch (error) {
    console.error("Services GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    );
  }
}

// POST create service (with auto car creation/lookup)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = serviceSchema.parse(body);

    let carId = data.carId;

    // If no carId, find or create car by plate number
    if (!carId && data.plateNumber) {
      let car = await prisma.car.findUnique({
        where: { plateNumber: data.plateNumber }
      });

      if (!car) {
        car = await prisma.car.create({
          data: {
            plateNumber: data.plateNumber,
            ownerName: data.ownerName || "",
            phone: data.phone || "",
            carModel: data.carModel || "",
            carColor: data.carColor || ""
          }
        });
      } else {
        // Update car info if provided
        if (data.ownerName || data.phone || data.carModel || data.carColor) {
          car = await prisma.car.update({
            where: { id: car.id },
            data: {
              ...(data.ownerName && { ownerName: data.ownerName }),
              ...(data.phone && { phone: data.phone }),
              ...(data.carModel && { carModel: data.carModel }),
              ...(data.carColor && { carColor: data.carColor })
            }
          });
        }
      }

      carId = car.id;
    }

    if (!carId) {
      return NextResponse.json(
        { error: "Car ID or plate number is required" },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        carId,
        oilTypeId: data.oilTypeId,
        currentKilometers: data.currentKilometers,
        nextKilometers: data.nextKilometers,
        oilLevel: data.oilLevel,
        oilChangeDate: new Date(data.oilChangeDate),
        oilFilterChanged: data.oilFilterChanged,
        serviceFeeIQD: data.serviceFeeIQD,
        totalPriceIQD: data.totalPriceIQD,
        notes: data.notes
      },
      include: { car: true, oilType: true }
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error("Services POST error:", error);
    return NextResponse.json(
      { error: "Failed to create service" },
      { status: 500 }
    );
  }
}
