import { NextResponse } from "next/server";
import { Prisma, ProjectStatus, ProjectType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";
import { createProjectSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const type = searchParams.get("type") as ProjectType | null;
  const sort = searchParams.get("sort") || "downloads";
  const category = searchParams.get("category") || "";
  const license = searchParams.get("license") || "";
  const gameVersion = searchParams.get("gameVersion") || "";
  const runtime = searchParams.get("runtime") || "";
  const limit = Math.min(Number(searchParams.get("limit") || 24), 100);
  const offset = Math.max(Number(searchParams.get("offset") || 0), 0);

  const where: Prisma.ProjectWhereInput = {
    status: ProjectStatus.PUBLIC,
  };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { summary: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ];
  }
  if (type && Object.values(ProjectType).includes(type)) {
    where.projectType = type;
  }
  if (category) {
    where.categories = { has: category };
  }
  if (license) {
    where.license = license;
  }
  if (gameVersion || runtime) {
    where.versions = {
      some: {
        ...(gameVersion ? { gameVersions: { has: gameVersion } } : {}),
        ...(runtime ? { runtimes: { has: runtime } } : {}),
      },
    };
  }

  let orderBy: Prisma.ProjectOrderByWithRelationInput = { downloads: "desc" };
  if (sort === "followers") orderBy = { followersCount: "desc" };
  else if (sort === "updated") orderBy = { updatedAt: "desc" };
  else if (sort === "newest") orderBy = { createdAt: "desc" };

  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy,
      take: limit,
      skip: offset,
      include: {
        owner: { select: { username: true, name: true, image: true } },
        versions: {
          orderBy: { publishedAt: "desc" },
          take: 1,
          select: { gameVersions: true, runtimes: true, versionNumber: true },
        },
      },
    }),
    prisma.project.count({ where }),
  ]);

  return NextResponse.json({ projects, total, limit, offset });
}

export async function POST(req: Request) {
  const actor = await authenticateRequest(req, "write:versions");
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const existing = await prisma.project.findUnique({ where: { slug: parsed.data.slug } });
    if (existing) {
      return NextResponse.json({ error: "Slug is already taken" }, { status: 409 });
    }

    const project = await prisma.project.create({
      data: {
        slug: parsed.data.slug,
        title: parsed.data.title,
        summary: parsed.data.summary,
        description: parsed.data.description,
        projectType: parsed.data.projectType,
        status: parsed.data.status,
        license: parsed.data.license,
        categories: parsed.data.categories,
        iconUrl: parsed.data.iconUrl ?? null,
        sourceUrl: parsed.data.sourceUrl || null,
        issuesUrl: parsed.data.issuesUrl || null,
        discordUrl: parsed.data.discordUrl || null,
        wikiUrl: parsed.data.wikiUrl || null,
        ownerId: actor.id,
        members: {
          create: {
            userId: actor.id,
            role: "OWNER",
            accepted: true,
          },
        },
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("Create project error:", err);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
