import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth";

export async function POST(req: Request) {
  const actor = await authenticateRequest(req);
  if (!actor || (actor.role !== "ADMIN" && actor.role !== "MODERATOR")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const action = String(body.action || "");

  if (action === "update_project") {
    const project = await prisma.project.update({
      where: { id: String(body.projectId) },
      data: {
        ...(body.status ? { status: body.status } : {}),
        ...(typeof body.featured === "boolean" ? { featured: body.featured } : {}),
      },
    });
    if (body.status === "REJECTED" || body.status === "PUBLIC") {
      await prisma.notification.create({
        data: {
          userId: project.ownerId,
          type: "MODERATION",
          title: `Project ${project.title} ${body.status === "PUBLIC" ? "Approved" : "Suspended"}`,
          message:
            body.reason ||
            `A moderator updated ${project.title}'s status to ${body.status}.`,
          link: `/project/${project.slug}`,
        },
      });
    }
    return NextResponse.json({ project });
  }

  if (action === "resolve_report") {
    const report = await prisma.report.update({
      where: { id: String(body.reportId) },
      data: { status: body.status || "RESOLVED" },
    });
    return NextResponse.json({ report });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
