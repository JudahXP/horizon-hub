import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProjectManageClient } from "@/components/ProjectManageClient";

export const dynamic = "force-dynamic";

export default async function ManageProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { slug } = await params;
  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      members: { include: { user: { select: { username: true } } } },
      gallery: { orderBy: { ordering: "asc" } },
      versions: { orderBy: { publishedAt: "desc" } },
    },
  });

  if (!project) notFound();

  const isMember =
    project.ownerId === session.user.id ||
    project.members.some((m) => m.userId === session.user.id) ||
    session.user.role === "ADMIN";
  if (!isMember) redirect("/dashboard");

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);

  const [events, availableDeps] = await Promise.all([
    prisma.downloadEvent.findMany({
      where: { projectId: project.id, createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
    }),
    prisma.project.findMany({
      where: { status: "PUBLIC", NOT: { id: project.id } },
      select: { id: true, slug: true, title: true },
      take: 50,
    }),
  ]);

  const map30 = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    map30.set(d.toISOString().slice(0, 10), 0);
  }
  for (const ev of events) {
    const key = ev.createdAt.toISOString().slice(0, 10);
    if (map30.has(key)) map30.set(key, (map30.get(key) || 0) + 1);
  }
  const chart30d = Array.from(map30.entries()).map(([date, count]) => ({ date, count }));
  const chart7d = chart30d.slice(-7);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/dashboard" className="text-xs text-[#F97316] inline-flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Manage: {project.title}
          </h1>
        </div>
        <Link
          href={`/project/${project.slug}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] text-xs font-semibold hover:border-[#F97316]"
        >
          <ExternalLink className="w-3.5 h-3.5" /> View Public Page
        </Link>
      </div>

      <ProjectManageClient
        project={project}
        availableDeps={availableDeps}
        chart7d={chart7d}
        chart30d={chart30d}
      />
    </div>
  );
}
