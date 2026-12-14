import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle, Download, Heart, Settings2, ExternalLink } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AnalyticsChart } from "@/components/AnalyticsChart";
import { formatDownloads } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const projects = await prisma.project.findMany({
    where: {
      OR: [
        { ownerId: session.user.id },
        { members: { some: { userId: session.user.id } } },
      ],
    },
    orderBy: { updatedAt: "desc" },
    include: {
      versions: { select: { id: true } },
    },
  });

  const projectIds = projects.map((p) => p.id);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 13);

  const events =
    projectIds.length > 0
      ? await prisma.downloadEvent.findMany({
          where: {
            projectId: { in: projectIds },
            createdAt: { gte: thirtyDaysAgo },
          },
          select: { createdAt: true },
        })
      : [];

  const dailyMap = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dailyMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const ev of events) {
    const key = ev.createdAt.toISOString().slice(0, 10);
    if (dailyMap.has(key)) dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
  }
  const chartData = Array.from(dailyMap.entries()).map(([date, count]) => ({ date, count }));

  const totalDownloads = projects.reduce((s, p) => s + p.downloads, 0);
  const totalFollowers = projects.reduce((s, p) => s + p.followersCount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Creator Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your Horizon mods, publish releases, and track downloads.
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-white text-sm font-bold"
        >
          <PlusCircle className="w-4 h-4" /> New Project
        </Link>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5">
          <p className="text-xs text-slate-500 uppercase font-semibold">Your Projects</p>
          <p className="mt-1 text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
            {projects.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5">
          <p className="text-xs text-slate-500 uppercase font-semibold">All-Time Downloads</p>
          <p className="mt-1 text-3xl font-extrabold font-mono text-[#F97316]">
            {formatDownloads(totalDownloads)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5">
          <p className="text-xs text-slate-500 uppercase font-semibold">Total Followers</p>
          <p className="mt-1 text-3xl font-extrabold font-mono text-[#F59E0B]">
            {formatDownloads(totalFollowers)}
          </p>
        </div>
      </div>

      <AnalyticsChart data={chartData} title="Portfolio Downloads (Last 14 Days)" />

      {/* Project List */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your Projects</h2>
        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E5E7EB] dark:border-[#272B36] p-10 text-center">
            <p className="text-sm text-slate-500">You haven&apos;t created any projects yet.</p>
            <Link
              href="/dashboard/new"
              className="mt-3 inline-block text-sm font-semibold text-[#F97316] hover:underline"
            >
              Create your first Horizon project &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {projects.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-bold text-slate-900 dark:text-white">{p.title}</h3>
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#1C2028] text-slate-300 border border-[#272B36]">
                      {p.status}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#F97316]/15 text-[#F97316]">
                      {p.projectType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{p.summary}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Download className="w-3.5 h-3.5 text-[#F97316]" /> {formatDownloads(p.downloads)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-[#EF4444]" /> {formatDownloads(p.followersCount)}
                    </span>
                    <span>{p.versions.length} version(s)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/project/${p.slug}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#272B36] text-xs font-medium hover:border-[#F97316]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </Link>
                  <Link
                    href={`/dashboard/${p.slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F97316] hover:bg-[#FB923C] text-white text-xs font-semibold"
                  >
                    <Settings2 className="w-3.5 h-3.5" /> Manage &amp; Publish
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
