import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ hash: string }> }
) {
  const { hash } = await context.params;
  const cleanHash = hash.toLowerCase().trim();

  const file = await prisma.versionFile.findFirst({
    where: {
      OR: [{ sha1: cleanHash }, { sha512: cleanHash }],
    },
    include: {
      version: {
        include: {
          files: true,
          dependencies: true,
        },
      },
    },
  });

  if (!file) {
    return NextResponse.json({ error: "Version file hash not found" }, { status: 404 });
  }

  const v = file.version;
  return NextResponse.json({
    id: v.id,
    project_id: v.projectId,
    name: v.name,
    version_number: v.versionNumber,
    version_type: v.channel.toLowerCase(),
    date_published: v.publishedAt.toISOString(),
    downloads: v.downloads,
    game_versions: v.gameVersions,
    loaders: v.runtimes,
    files: v.files.map((f) => ({
      hashes: { sha1: f.sha1, sha512: f.sha512 },
      url: f.url,
      filename: f.filename,
      primary: f.primary,
      size: f.size,
      target_runtime: f.targetRuntime,
    })),
  });
}
