import React from "react";
import Link from "next/link";
import { Search, ArrowRight, Flame, TrendingUp, Package, Download, Users, Cpu } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProjectCard } from "@/components/ProjectCard";
import { formatDownloads, PROJECT_TYPES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, trending, totalProjects, downloadAgg, totalCreators] = await Promise.all([
    prisma.project.findMany({
      where: { status: "PUBLIC", featured: true },
      orderBy: { downloads: "desc" },
      take: 3,
      include: {
        owner: { select: { username: true, name: true } },
        versions: { orderBy: { publishedAt: "desc" }, take: 1, select: { gameVersions: true, runtimes: true, versionNumber: true } },
      },
    }),
    prisma.project.findMany({
      where: { status: "PUBLIC" },
      orderBy: { downloads: "desc" },
      take: 6,
      include: {
        owner: { select: { username: true, name: true } },
        versions: { orderBy: { publishedAt: "desc" }, take: 1, select: { gameVersions: true, runtimes: true, versionNumber: true } },
      },
    }),
    prisma.project.count({ where: { status: "PUBLIC" } }),
    prisma.project.aggregate({ where: { status: "PUBLIC" }, _sum: { downloads: true } }),
    prisma.user.count({ where: { banned: false } }),
  ]);

  const totalDownloads = downloadAgg._sum.downloads ?? 0;

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] dark:border-[#272B36] bg-gradient-to-b from-[#F97316]/10 via-transparent to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F97316]/15 border border-[#F97316]/30 text-[#F97316] text-xs font-semibold mb-6">
            <Cpu className="w-3.5 h-3.5" />
            <span>Built for Horizon 0.1+ &amp; Cloud Client</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-3xl mx-auto">
            The repository for{" "}
            <span className="bg-gradient-to-r from-[#F97316] to-[#F59E0B] bg-clip-text text-transparent">
              Rust-powered
            </span>{" "}
            Minecraft mods.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Discover and distribute native Rust modules, sandboxed WASM plugins, curated modpacks, resource packs, and WGPU shaders with zero-config SHA-512 verification.
          </p>

          {/* Quick Search Bar */}
          <form action="/mods" method="GET" className="mt-8 max-w-xl mx-auto flex gap-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="q"
                placeholder="Search FerriteCore, OxidizeNet, WASM plugins..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#1C2028] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#F97316] shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#F97316] hover:bg-[#FB923C] active:bg-[#EA580C] text-white font-semibold transition-colors shadow-lg shadow-[#F97316]/20"
            >
              Search
            </button>
          </form>

          {/* Category Quick Pills */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {PROJECT_TYPES.map((t) => (
              <Link
                key={t.value}
                href={`/${t.slug}`}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] text-slate-700 dark:text-slate-300 hover:border-[#F97316] hover:text-[#F97316] transition-colors"
              >
                {t.label}s
              </Link>
            ))}
          </div>

          {/* Live Platform Stats */}
          <div className="mt-12 grid grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white/80 dark:bg-[#14171D]/80 p-4">
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Package className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Projects</span>
              </div>
              <p className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white">
                {formatDownloads(totalProjects)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white/80 dark:bg-[#14171D]/80 p-4">
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Downloads</span>
              </div>
              <p className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white">
                {formatDownloads(totalDownloads)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white/80 dark:bg-[#14171D]/80 p-4">
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Users className="w-3.5 h-3.5 text-[#F97316]" />
                <span>Creators</span>
              </div>
              <p className="mt-1 text-2xl font-bold font-mono text-slate-900 dark:text-white">
                {formatDownloads(totalCreators)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#F97316]" />
              Featured Ecosystem Picks
            </h2>
            <Link
              href="/mods"
              className="text-sm font-medium text-[#F97316] hover:text-[#FB923C] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featured.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}

      {/* Trending Projects */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#F59E0B]" />
            Trending on Horizon Hub
          </h2>
          <Link
            href="/mods?sort=downloads"
            className="text-sm font-medium text-[#F97316] hover:text-[#FB923C] inline-flex items-center gap-1"
          >
            Browse directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {trending.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
