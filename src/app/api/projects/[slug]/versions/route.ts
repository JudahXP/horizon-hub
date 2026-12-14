import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";
import { createVersionSchema } from "@/lib/validators";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await context.params;
  const project = await prisma.project.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: { members: true, followers: { select: { userId: true } } },
  });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const isMember =
    project.ownerId === actor.id ||
    project.members.some((m) => m.userId === actor.id && m.accepted);
  if (!isMember && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createVersionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const version = await prisma.version.create({
      data: {
        projectId: project.id,
        versionNumber: parsed.data.versionNumber,
        name: parsed.data.name,
        changelog: parsed.data.changelog,
        channel: parsed.data.channel,
        gameVersions: parsed.data.gameVersions,
        runtimes: parsed.data.runtimes,
        files: {
          create: parsed.data.files.map((f, idx) => ({
            filename: f.filename,
            url: f.url,
            size: f.size,
            sha1: f.sha1,
            sha512: f.sha512,
            primary: idx === 0 ? true : f.primary,
            targetRuntime: f.targetRuntime ?? null,
          })),
        },
        dependencies: {
          create: parsed.data.dependencies.map((d) => ({
            projectId: d.projectId,
            dependencyType: d.dependencyType,
            versionRange: d.versionRange ?? null,
          })),
        },
      },
      include: { files: true, dependencies: true },
    });

    await prisma.project.update({
      where: { id: project.id },
      data: { updatedAt: new Date() },
    });

    if (project.followers.length > 0) {
      await prisma.notification.createMany({
        data: project.followers
          .filter((f) => f.userId !== actor.id)
          .map((f) => ({
            userId: f.userId,
            type: "NEW_VERSION",
            title: `New release: ${project.title} ${version.versionNumber}`,
            message: `${project.title} published ${version.name} (${version.channel}).`,
            link: `/project/${project.slug}`,
          })),
      });
    }

    return NextResponse.json({ version }, { status: 201 });
  } catch (err) {
    console.error("Publish version error:", err);
    return NextResponse.json({ error: "Failed to publish version" }, { status: 500 });
  }
}
