import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const actor = await authenticateRequest(req);
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const existing = await prisma.projectFollow.findUnique({
    where: { userId_projectId: { userId: actor.id, projectId: project.id } },
  });

  if (existing) {
    await prisma.$transaction([
      prisma.projectFollow.delete({
        where: { userId_projectId: { userId: actor.id, projectId: project.id } },
      }),
      prisma.project.update({
        where: { id: project.id },
        data: { followersCount: { decrement: 1 } },
      }),
    ]);
    return NextResponse.json({ following: false, followersCount: Math.max(0, project.followersCount - 1) });
  } else {
    await prisma.$transaction([
      prisma.projectFollow.create({
        data: { userId: actor.id, projectId: project.id },
      }),
      prisma.project.update({
        where: { id: project.id },
        data: { followersCount: { increment: 1 } },
      }),
    ]);
    return NextResponse.json({ following: true, followersCount: project.followersCount + 1 });
  }
}
