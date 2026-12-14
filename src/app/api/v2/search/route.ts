import { NextResponse } from "next/server";
import { Prisma, ProjectStatus, ProjectType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query")?.trim() || "";
  const index = searchParams.get("index") || "downloads";
  const projectType = searchParams.get("project_type")?.toUpperCase() as ProjectType | undefined;
  const limit = Math.min(Number(searchParams.get("limit") || 20), 100);
  const offset = Math.max(Number(searchParams.get("offset") || 0), 0);

  const where: Prisma.ProjectWhereInput = { status: ProjectStatus.PUBLIC };
  if (query) {
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { summary: { contains: query, mode: "insensitive" } },
      { slug: { contains: query, mode: "insensitive" } },
    ];
  }
  if (projectType && Object.values(ProjectType).includes(projectType)) {
    where.projectType = projectType;
  }

  let orderBy: Prisma.ProjectOrderByWithRelationInput = { downloads: "desc" };
  if (index === "follows") orderBy = { followersCount: "desc" };
  else if (index === "newest") orderBy = { createdAt: "desc" };
  else if (index === "updated") orderBy = { updatedAt: "desc" };

  const [hits, totalHits] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy,
      take: limit,
      skip: offset,
      include: {
        owner: { select: { username: true } },
        versions: { orderBy: { publishedAt: "desc" }, take: 1 },
      },
    }),
    prisma.project.count({ where }),
  ]);

  return NextResponse.json({
    hits: hits.map((p) => ({
      project_id: p.id,
      slug: p.slug,
      project_type: p.projectType.toLowerCase(),
      author: p.owner.username,
      title: p.title,
      description: p.summary,
      categories: p.categories,
      versions: p.versions[0]?.gameVersions ?? [],
      runtimes: p.versions[0]?.runtimes ?? [],
      downloads: p.downloads,
      follows: p.followersCount,
      icon_url: p.iconUrl,
      license: p.license,
      latest_version: p.versions[0]?.versionNumber ?? null,
      date_created: p.createdAt.toISOString(),
      date_modified: p.updatedAt.toISOString(),
    })),
    offset,
    limit,
    total_hits: totalHits,
  });
}
