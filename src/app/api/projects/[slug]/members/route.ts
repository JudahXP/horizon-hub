import { NextResponse } from "next/server";
import { MemberRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.ownerId !== actor.id && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Only the project owner can manage members" }, { status: 403 });
  }

  const body = await req.json();
  const username = String(body.username || "").toLowerCase().trim();
  const role = (body.role as MemberRole) || "MAINTAINER";

  const targetUser = await prisma.user.findUnique({ where: { username } });
  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: targetUser.id } },
    update: { role },
    create: {
      projectId: project.id,
      userId: targetUser.id,
      role,
      accepted: true,
    },
    include: { user: { select: { id: true, username: true, name: true, image: true } } },
  });

  await prisma.notification.create({
    data: {
      userId: targetUser.id,
      type: "TEAM_INVITE",
      title: `Added to ${project.title}`,
      message: `You were added as ${role} on ${project.title}.`,
      link: `/dashboard/${project.slug}`,
    },
  });

  return NextResponse.json({ member }, { status: 201 });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId") || "";

  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.ownerId !== actor.id && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (userId === project.ownerId) {
    return NextResponse.json({ error: "Cannot remove project owner" }, { status: 400 });
  }

  await prisma.projectMember.deleteMany({
    where: { projectId: project.id, userId },
  });

  return NextResponse.json({ removed: true });
}
