import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";
import { createVersionSchema } from "@/lib/validators";

export async function GET(
  req: Request,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  const { idOrSlug } = await context.params;
  const { searchParams } = new URL(req.url);
  const gameVersion = searchParams.get("game_version");
  const runtime = searchParams.get("runtime");

  const project = await prisma.project.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    select: { id: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const versions = await prisma.version.findMany({
    where: {
      projectId: project.id,
      ...(gameVersion ? { gameVersions: { has: gameVersion } } : {}),
      ...(runtime ? { runtimes: { has: runtime } } : {}),
    },
    orderBy: { publishedAt: "desc" },
    include: {
      files: true,
      dependencies: { include: { project: { select: { id: true, slug: true } } } },
    },
  });

  return NextResponse.json(
    versions.map((v) => ({
      id: v.id,
      project_id: v.projectId,
      name: v.name,
      version_number: v.versionNumber,
      changelog: v.changelog,
      date_published: v.publishedAt.toISOString(),
      downloads: v.downloads,
      version_type: v.channel.toLowerCase(),
      game_versions: v.gameVersions,
      loaders: v.runtimes,
      dependencies: v.dependencies.map((d) => ({
        project_id: d.projectId,
        project_slug: d.project.slug,
        dependency_type: d.dependencyType.toLowerCase(),
        version_range: d.versionRange,
      })),
      files: v.files.map((f) => ({
        hashes: { sha1: f.sha1, sha512: f.sha512 },
        url: f.url,
        filename: f.filename,
        primary: f.primary,
        size: f.size,
        target_runtime: f.targetRuntime,
      })),
    }))
  );
}

export async function POST(
  req: Request,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { idOrSlug } = await context.params;
  const project = await prisma.project.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: { members: true },
  });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const isMember =
    project.ownerId === actor.id ||
    project.members.some((m) => m.userId === actor.id && m.accepted);
  if (!isMember && actor.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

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
    },
    include: { files: true },
  });

  return NextResponse.json(
    {
      id: version.id,
      project_id: version.projectId,
      version_number: version.versionNumber,
      files: version.files,
    },
    { status: 201 }
  );
}
