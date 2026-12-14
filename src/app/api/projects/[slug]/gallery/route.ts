import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const project = await prisma.project.findUnique({
    where: { slug },
    include: { members: true },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const canEdit =
    project.ownerId === actor.id ||
    project.members.some((m) => m.userId === actor.id) ||
    actor.role === "ADMIN";
  if (!canEdit) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const image = await prisma.galleryImage.create({
    data: {
      projectId: project.id,
      url: String(body.url),
      title: body.title ? String(body.title) : null,
      description: body.description ? String(body.description) : null,
    },
  });

  return NextResponse.json({ image }, { status: 201 });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const { searchParams } = new URL(req.url);
  const imageId = searchParams.get("imageId") || "";

  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.ownerId !== actor.id && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.galleryImage.deleteMany({
    where: { id: imageId, projectId: project.id },
  });
  return NextResponse.json({ deleted: true });
}
