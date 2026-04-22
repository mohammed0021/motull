import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const oilTypeUpdateSchema = z.object({
  brand: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  priceIQD: z.number().min(0).optional()
});

// PUT update oil type
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = oilTypeUpdateSchema.parse(body);

    if (data.brand) {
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
    }

    const oilType = await prisma.oilType.update({
      where: { id: parseInt(id) },
      data
    });

    return NextResponse.json(oilType);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error("OilType PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update oil type" },
      { status: 500 }
    );
  }
}

// DELETE oil type
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.oilType.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("OilType DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete oil type" },
      { status: 500 }
    );
  }
}
