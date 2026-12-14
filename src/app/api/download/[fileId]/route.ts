import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await context.params;
  const file = await prisma.versionFile.findUnique({
    where: { id: fileId },
    include: { version: true },
  });

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.version.update({
      where: { id: file.versionId },
      data: { downloads: { increment: 1 } },
    }),
    prisma.project.update({
      where: { id: file.version.projectId },
      data: { downloads: { increment: 1 } },
    }),
    prisma.downloadEvent.create({
      data: {
        projectId: file.version.projectId,
        versionId: file.versionId,
      },
    }),
  ]);

  return NextResponse.redirect(file.url, 302);
}
