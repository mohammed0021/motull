import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const settingsSchema = z.object({
  shopName: z.string().optional(),
  defaultServiceFeeIQD: z.number().min(0).optional(),
  oilBrands: z.string().optional(),
  defaultOilBrand: z.string().optional()
});

function normalizeBrands(raw?: string): string[] {
  return (raw || "")
    .split(",")
    .map((brand) => brand.trim())
    .filter(Boolean)
    .filter((brand, index, all) => all.indexOf(brand) === index);
}

// GET settings
export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({ where: { id: 1 } });

    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          id: 1,
          shopName: "Motul",
          defaultServiceFeeIQD: 5000,
          oilBrands: "Motul",
          defaultOilBrand: "Motul"
        }
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Settings GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// PUT update settings
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = settingsSchema.parse(body);
    const current = await prisma.settings.findUnique({ where: { id: 1 } });

    const normalizedBrands = normalizeBrands(
      parsed.oilBrands ?? current?.oilBrands ?? "Motul"
    );

    if (normalizedBrands.length === 0) {
      return NextResponse.json(
        { error: "At least one oil brand is required" },
        { status: 400 }
      );
    }

    const defaultOilBrand = (
      parsed.defaultOilBrand ??
      current?.defaultOilBrand ??
      normalizedBrands[0]
    ).trim();

    if (!normalizedBrands.includes(defaultOilBrand)) {
      return NextResponse.json(
        { error: "Default oil brand must be part of oil brands list" },
        { status: 400 }
      );
    }

    const data = {
      ...parsed,
      oilBrands: normalizedBrands.join(", "),
      defaultOilBrand
    };

    const settings = await prisma.settings.update({
      where: { id: 1 },
      data
    });

    return NextResponse.json(settings);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error("Settings PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
