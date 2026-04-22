import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const oilTypeSchema = z.object({
  brand: z.string().min(1),
  name: z.string().min(1),
  priceIQD: z.number().min(0)
});

// GET all oil types
export async function GET() {
  try {
    const oilTypes = await prisma.oilType.findMany({
      orderBy: [{ brand: "asc" }, { name: "asc" }]
    });
    return NextResponse.json(oilTypes);
  } catch (error) {
    console.error("OilTypes GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch oil types" },
      { status: 500 }
    );
  }
}

// POST create oil type
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = oilTypeSchema.parse(body);

    const settings = await prisma.settings.findUnique({ where: { id: 1 } });
    const availableBrands = (settings?.oilBrands || "Motul")
      .split(",")
      .map((brand) => brand.trim())
      .filter(Boolean);

    if (!availableBrands.includes(data.brand)) {
      return NextResponse.json(
        { error: "Selected brand is not allowed" },
        { status: 400 }
      );
    }

    const oilType = await prisma.oilType.create({ data });
    return NextResponse.json(oilType, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error("OilTypes POST error:", error);
    return NextResponse.json(
      { error: "Failed to create oil type" },
      { status: 500 }
    );
  }
}
