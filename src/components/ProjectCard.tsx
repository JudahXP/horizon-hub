import React from "react";
import Link from "next/link";
import { Download, Heart, Box, Cpu, Layers, Palette, Sparkles } from "lucide-react";
import { ProjectType } from "@prisma/client";
import { formatDownloads, timeAgo } from "@/lib/constants";

export interface ProjectCardData {
  id: string;
  slug: string;
  title: string;
  summary: string;
  projectType: ProjectType;
  iconUrl: string | null;
  license: string;
  categories: string[];
  downloads: number;
  followersCount: number;
  updatedAt: string | Date;
  owner: { username: string; name?: string | null };
  versions?: { gameVersions: string[]; runtimes: string[]; versionNumber: string }[];
}

function typeBadge(type: ProjectType) {
  switch (type) {
    case "MOD":
      return { label: "Rust Mod", Icon: Cpu };
    case "PLUGIN":
      return { label: "WASM Plugin", Icon: Box };
    case "MODPACK":
      return { label: "Modpack", Icon: Layers };
    case "RESOURCEPACK":
      return { label: "Resource Pack", Icon: Palette };
    case "SHADER":
      return { label: "Shader", Icon: Sparkles };
  }
}

export function ProjectCard({ project }: { project: ProjectCardData }) {
  const { label, Icon } = typeBadge(project.projectType);
  const latest = project.versions?.[0];

  return (
    <Link
      href={`/project/${project.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F97316]/60 hover:shadow-lg hover:shadow-[#F97316]/5"
    >
      <div>
        <div className="flex items-start gap-3.5">
          {project.iconUrl ? (
            <img
              src={project.iconUrl}
              alt={project.title}
              className="w-14 h-14 rounded-xl object-cover border border-[#E5E7EB] dark:border-[#272B36] shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#F97316]/20 to-[#F59E0B]/10 border border-[#F97316]/30 flex items-center justify-center shrink-0">
              <Icon className="w-7 h-7 text-[#F97316]" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-base text-slate-900 dark:text-white truncate group-hover:text-[#F97316] transition-colors">
                {project.title}
              </h3>
              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/20">
                {label}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              by <span className="font-medium text-slate-700 dark:text-slate-300">{project.owner.username}</span>
              {" · "}
              <span>Updated {timeAgo(project.updatedAt)}</span>
            </p>
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
          {project.summary}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {project.categories.slice(0, 3).map((cat) => (
            <span
              key={cat}
              className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-[#1C2028] text-slate-700 dark:text-slate-300 border border-[#E5E7EB] dark:border-[#272B36]"
            >
              {cat}
            </span>
          ))}
          {latest?.runtimes.slice(0, 1).map((rt) => (
            <span
              key={rt}
              className="px-2 py-0.5 rounded-md text-xs font-mono bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20"
            >
              {rt}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#E5E7EB] dark:border-[#272B36] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
            <Download className="w-3.5 h-3.5 text-[#F97316]" />
            {formatDownloads(project.downloads)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-[#EF4444]" />
            {formatDownloads(project.followersCount)}
          </span>
        </div>
        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1C2028] text-slate-600 dark:text-slate-300">
          {project.license}
        </span>
      </div>
    </Link>
  );
}
