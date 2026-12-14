import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const project = await prisma.project.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: {
      owner: { select: { id: true, username: true, name: true, image: true } },
      members: { include: { user: { select: { id: true, username: true, name: true, image: true } } } },
      versions: {
        orderBy: { publishedAt: "desc" },
        include: {
          files: true,
          dependencies: { include: { project: { select: { id: true, slug: true, title: true, iconUrl: true } } } },
        },
      },
      gallery: { orderBy: { ordering: "asc" } },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ project });
}

export async function PATCH(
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

  const member = project.members.find((m) => m.userId === actor.id);
  const canEdit =
    project.ownerId === actor.id ||
    member?.role === "OWNER" ||
    member?.role === "MAINTAINER" ||
    actor.role === "ADMIN";
  if (!canEdit) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const updated = await prisma.project.update({
    where: { id: project.id },
    data: {
      title: body.title ?? project.title,
      summary: body.summary ?? project.summary,
      description: body.description ?? project.description,
      status: body.status ?? project.status,
      license: body.license ?? project.license,
      categories: Array.isArray(body.categories) ? body.categories : project.categories,
      iconUrl: body.iconUrl !== undefined ? body.iconUrl : project.iconUrl,
      sourceUrl: body.sourceUrl !== undefined ? body.sourceUrl || null : project.sourceUrl,
      issuesUrl: body.issuesUrl !== undefined ? body.issuesUrl || null : project.issuesUrl,
      discordUrl: body.discordUrl !== undefined ? body.discordUrl || null : project.discordUrl,
      wikiUrl: body.wikiUrl !== undefined ? body.wikiUrl || null : project.wikiUrl,
    },
  });

  return NextResponse.json({ project: updated });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (project.ownerId !== actor.id && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.project.delete({ where: { id: project.id } });
  return NextResponse.json({ deleted: true });
}
