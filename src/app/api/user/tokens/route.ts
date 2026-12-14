import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";
import { createTokenSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const actor = await authenticateRequest(req, "manage:profile");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tokens = await prisma.personalAccessToken.findMany({
    where: { userId: actor.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      prefix: true,
      scopes: true,
      lastUsedAt: true,
      expiresAt: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ tokens });
}

export async function POST(req: Request) {
  const actor = await authenticateRequest(req, "manage:profile");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createTokenSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const rawSecret = `hzh_${crypto.randomBytes(24).toString("hex")}`;
  const tokenHash = crypto.createHash("sha256").update(rawSecret).digest("hex");
  const prefix = rawSecret.slice(0, 10);
  const expiresAt = parsed.data.expiresInDays
    ? new Date(Date.now() + parsed.data.expiresInDays * 86400_000)
    : null;

  const token = await prisma.personalAccessToken.create({
    data: {
      userId: actor.id,
      name: parsed.data.name,
      tokenHash,
      prefix,
      scopes: parsed.data.scopes,
      expiresAt,
    },
    select: {
      id: true,
      name: true,
      prefix: true,
      scopes: true,
      expiresAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ token, rawSecret }, { status: 201 });
}

export async function DELETE(req: Request) {
  const actor = await authenticateRequest(req, "manage:profile");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  await prisma.personalAccessToken.deleteMany({
    where: { id, userId: actor.id },
  });
  return NextResponse.json({ deleted: true });
}
