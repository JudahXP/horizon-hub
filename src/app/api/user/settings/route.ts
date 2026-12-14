import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";

export async function GET(req: Request) {
  const actor = await authenticateRequest(req, "manage:profile");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: actor.id },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      image: true,
      bio: true,
      role: true,
      githubUrl: true,
      discordHandle: true,
      websiteUrl: true,
      accounts: { select: { provider: true, providerAccountId: true } },
    },
  });
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const actor = await authenticateRequest(req, "manage:profile");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body.newPassword) {
    const user = await prisma.user.findUnique({ where: { id: actor.id } });
    if (user?.passwordHash) {
      const valid = await bcrypt.compare(String(body.currentPassword || ""), user.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
    }
    const newHash = await bcrypt.hash(String(body.newPassword), 10);
    await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: newHash } });
    return NextResponse.json({ updated: true });
  }

  const updated = await prisma.user.update({
    where: { id: actor.id },
    data: {
      name: body.name !== undefined ? String(body.name) : undefined,
      bio: body.bio !== undefined ? String(body.bio) : undefined,
      image: body.image !== undefined ? body.image || null : undefined,
      githubUrl: body.githubUrl !== undefined ? body.githubUrl || null : undefined,
      discordHandle: body.discordHandle !== undefined ? body.discordHandle || null : undefined,
      websiteUrl: body.websiteUrl !== undefined ? body.websiteUrl || null : undefined,
    },
    select: {
      id: true,
      username: true,
      name: true,
      bio: true,
      image: true,
      githubUrl: true,
      discordHandle: true,
      websiteUrl: true,
    },
  });

  return NextResponse.json({ user: updated });
}
