import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";

export async function POST(req: Request) {
  const actor = await authenticateRequest(req);
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const report = await prisma.report.create({
    data: {
      projectId: String(body.projectId),
      reporterId: actor.id,
      reason: String(body.reason || "Suspicious binary / policy violation"),
      details: String(body.details || ""),
    },
  });
  return NextResponse.json({ report }, { status: 201 });
}
