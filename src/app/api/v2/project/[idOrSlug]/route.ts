import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ idOrSlug: string }> }
) {
  const { idOrSlug } = await context.params;
  const project = await prisma.project.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      status: { in: ["PUBLIC", "UNLISTED"] },
    },
    include: {
      owner: { select: { id: true, username: true } },
      versions: { orderBy: { publishedAt: "desc" }, select: { id: true, gameVersions: true } },
      gallery: { orderBy: { ordering: "asc" } },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const allGameVersions = Array.from(
    new Set(project.versions.flatMap((v) => v.gameVersions))
  );

  return NextResponse.json({
    id: project.id,
    slug: project.slug,
    project_type: project.projectType.toLowerCase(),
    team: project.owner.username,
    title: project.title,
    description: project.summary,
    body: project.description,
    status: project.status.toLowerCase(),
    published: project.createdAt.toISOString(),
    updated: project.updatedAt.toISOString(),
    downloads: project.downloads,
    followers: project.followersCount,
    categories: project.categories,
    versions: project.versions.map((v) => v.id),
    game_versions: allGameVersions,
    icon_url: project.iconUrl,
    source_url: project.sourceUrl,
    issues_url: project.issuesUrl,
    wiki_url: project.wikiUrl,
    discord_url: project.discordUrl,
    license: { id: project.license, name: project.license },
    gallery: project.gallery.map((g) => ({
      url: g.url,
      title: g.title,
      description: g.description,
      ordering: g.ordering,
    })),
  });
}
