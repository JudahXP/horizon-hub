import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Code2, Bug, MessageSquare, BookOpen, Scale, Calendar, Shield } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ProjectDetailClient } from "@/components/ProjectDetailClient";
import { timeAgo } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      owner: { select: { id: true, username: true, name: true, image: true } },
      members: { include: { user: { select: { id: true, username: true, name: true } } } },
      versions: {
        orderBy: { publishedAt: "desc" },
        include: {
          files: true,
          dependencies: {
            include: { project: { select: { id: true, slug: true, title: true, iconUrl: true } } },
          },
        },
      },
      gallery: { orderBy: { ordering: "asc" } },
    },
  });

  if (!project) notFound();

  let initialFollowing = false;
  if (session?.user?.id) {
    const follow = await prisma.projectFollow.findUnique({
      where: { userId_projectId: { userId: session.user.id, projectId: project.id } },
    });
    initialFollowing = Boolean(follow);
  }

  const serializedProject = {
    ...project,
    versions: project.versions.map((v) => ({
      ...v,
      publishedAt: v.publishedAt.toISOString(),
    })),
  };

  const links = [
    { label: "Source Code", url: project.sourceUrl, Icon: Code2 },
    { label: "Issue Tracker", url: project.issuesUrl, Icon: Bug },
    { label: "Discord", url: project.discordUrl, Icon: MessageSquare },
    { label: "Wiki / Docs", url: project.wikiUrl, Icon: BookOpen },
  ].filter((l) => Boolean(l.url));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <ProjectDetailClient
            project={serializedProject}
            initialFollowing={initialFollowing}
            isAuthenticated={Boolean(session?.user)}
          />
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          {links.length > 0 && (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5 space-y-2.5">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">External Links</h2>
              {links.map(({ label, url, Icon }) => (
                <a
                  key={label}
                  href={url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#FAFAFA] dark:bg-[#1C2028] text-sm text-slate-700 dark:text-slate-200 hover:text-[#F97316]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#F97316]" /> {label}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5 space-y-3 text-xs">
            <h2 className="font-bold text-sm text-slate-900 dark:text-white">Details</h2>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5" /> License
              </span>
              <span className="font-mono font-semibold">{project.license}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Published
              </span>
              <span>{timeAgo(project.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Updated
              </span>
              <span>{timeAgo(project.updatedAt)}</span>
            </div>
            <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#272B36]">
              <span className="text-slate-500 block mb-1">Project ID</span>
              <code className="font-mono text-[11px] bg-slate-100 dark:bg-[#1C2028] px-2 py-1 rounded block truncate">
                {project.id}
              </code>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5 space-y-3">
            <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#F97316]" /> Team Members
            </h2>
            <div className="space-y-2">
              {project.members.map((m) => (
                <Link
                  key={m.id}
                  href={`/user/${m.user.username}`}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1C2028]"
                >
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {m.user.username}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F97316]/15 text-[#F97316]">
                    {m.role}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
