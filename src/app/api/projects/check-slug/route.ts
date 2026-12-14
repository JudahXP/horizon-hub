import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug")?.toLowerCase().trim() || "";
  if (!/^[a-z0-9-]{3,64}$/.test(slug)) {
    return NextResponse.json({ available: false, reason: "Invalid format" });
  }

  const existing = await prisma.project.findUnique({
    where: { slug },
    select: { id: true },
  });

  return NextResponse.json({ available: !existing });
}
