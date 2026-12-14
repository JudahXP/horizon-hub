import React from "react";
import { notFound } from "next/navigation";
import { Calendar, Github, Globe, MessageSquare, Package, Heart } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProjectCard } from "@/components/ProjectCard";

export const dynamic = "force-dynamic";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      ownedProjects: {
        where: { status: "PUBLIC" },
        orderBy: { downloads: "desc" },
        include: {
          owner: { select: { username: true, name: true } },
          versions: {
            orderBy: { publishedAt: "desc" },
            take: 1,
            select: { gameVersions: true, runtimes: true, versionNumber: true },
          },
        },
      },
      follows: {
        include: {
          project: {
            include: {
              owner: { select: { username: true, name: true } },
              versions: {
                orderBy: { publishedAt: "desc" },
                take: 1,
                select: { gameVersions: true, runtimes: true, versionNumber: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6">
        {user.image ? (
          <img src={user.image} alt={user.username} className="w-24 h-24 rounded-2xl object-cover" />
        ) : (
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#F97316] to-[#F59E0B] flex items-center justify-center text-white text-3xl font-extrabold shrink-0">
            {user.username.slice(0, 2).toUpperCase()}
          </div>
        )}

        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {user.name || user.username}
            </h1>
            <span className="font-mono text-sm text-slate-500">@{user.username}</span>
            {user.role !== "USER" && (
              <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-[#F97316]/15 text-[#F97316]">
                {user.role}
              </span>
            )}
          </div>

          {user.bio && <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{user.bio}</p>}

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Joined {user.createdAt.toLocaleDateString()}
            </span>
            {user.githubUrl && (
              <a
                href={user.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F97316]"
              >
                <Github className="w-3.5 h-3.5" /> GitHub
              </a>
            )}
            {user.websiteUrl && (
              <a
                href={user.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#F97316]"
              >
                <Globe className="w-3.5 h-3.5" /> Website
              </a>
            )}
            {user.discordHandle && (
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" /> {user.discordHandle}
              </span>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Package className="w-5 h-5 text-[#F97316]" />
          Published Projects ({user.ownedProjects.length})
        </h2>
        {user.ownedProjects.length === 0 ? (
          <p className="text-sm text-slate-500">No public projects published yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {user.ownedProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#EF4444]" />
          Followed Projects ({user.follows.length})
        </h2>
        {user.follows.length === 0 ? (
          <p className="text-sm text-slate-500">Not following any projects yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {user.follows.map((f) => (
              <ProjectCard key={f.project.id} project={f.project} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
