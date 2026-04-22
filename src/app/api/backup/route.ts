import { NextRequest, NextResponse } from "next/server";
import { readFile, writeFile, copyFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "prisma", "database.db");

// GET - export/download backup
export async function GET() {
  try {
    if (!existsSync(DB_PATH)) {
      return NextResponse.json(
        { error: "Database not found" },
        { status: 404 }
      );
    }

    const dbBuffer = await readFile(DB_PATH);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `motul-backup-${timestamp}.db`;

    return new NextResponse(dbBuffer, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"`
      }
    });
  } catch (error) {
    console.error("Backup export error:", error);
    return NextResponse.json(
      { error: "Failed to export backup" },
      { status: 500 }
    );
  }
}

// POST - restore from backup
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("backup") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No backup file provided" },
        { status: 400 }
      );
    }

    // Create a backup of current DB before restore
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupBeforeRestore = path.join(
      process.cwd(),
      "prisma",
      `database-before-restore-${timestamp}.db`
    );

    if (existsSync(DB_PATH)) {
      await copyFile(DB_PATH, backupBeforeRestore);
    }

    // Write the uploaded file as the new database
    const arrayBuffer = await file.arrayBuffer();
    await writeFile(DB_PATH, Buffer.from(arrayBuffer));

    return NextResponse.json({
      success: true,
      message: "Database restored successfully",
      previousBackup: backupBeforeRestore
    });
  } catch (error) {
    console.error("Backup restore error:", error);
    return NextResponse.json(
      { error: "Failed to restore backup" },
      { status: 500 }
    );
  }
}
