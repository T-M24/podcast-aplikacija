import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const formData = await req.formData();
  const file = formData.get("slika") as File;

  if (!file) {
    return NextResponse.json({ error: "Nema fajla" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });

  const fileName = `${id}_${Date.now()}.${file.name.split(".").pop()}`;
  const filePath = path.join(uploadDir, fileName);
  await writeFile(filePath, buffer);

  const imageUrl = `/api/uploads/${fileName}`;

  const korisnik = await prisma.korisnik.update({
    where: { id: parseInt(id) },
    data: { profilnaSlika: imageUrl },
  });

  return NextResponse.json({ profilnaSlika: korisnik.profilnaSlika });
}
