"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProjectType } from "@prisma/client";
import { ProjectCard, ProjectCardData } from "./ProjectCard";
import {
  PROJECT_TYPES,
  GAME_VERSIONS,
  RUST_RUNTIMES,
  CATEGORIES,
  LICENSES,
} from "@/lib/constants";

interface BrowseClientProps {
  initialType: ProjectType;
  initialQuery?: string;
  initialSort?: string;
}

export function BrowseClient({
  initialType,
  initialQuery = "",
  initialSort = "downloads",
}: BrowseClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [projectType, setProjectType] = useState<ProjectType | "">(initialType);
  const [sort, setSort] = useState(initialSort);
  const [gameVersion, setGameVersion] = useState("");
  const [runtime, setRuntime] = useState("");
  const [category, setCategory] = useState("");
  const [license, setLicense] = useState("");
  const [projects, setProjects] = useState<ProjectCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (projectType) params.set("type", projectType);
    if (sort) params.set("sort", sort);
    if (gameVersion) params.set("gameVersion", gameVersion);
    if (runtime) params.set("runtime", runtime);
    if (category) params.set("category", category);
    if (license) params.set("license", license);

    try {
      const res = await fetch(`/api/projects?${params.toString()}`);
      const data = await res.json();
      setProjects(data.projects || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [query, projectType, sort, gameVersion, runtime, category, license]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const clearFilters = () => {
    setQuery("");
    setGameVersion("");
    setRuntime("");
    setCategory("");
    setLicense("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Multi-Facet Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-6">
          <div className="rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#F97316]" />
                Filters
              </h2>
              {(gameVersion || runtime || category || license || query) && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-[#F97316] hover:underline flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            {/* Project Type */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Project Type
              </p>
              <div className="space-y-1">
                {PROJECT_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setProjectType(projectType === t.value ? "" : t.value)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      projectType === t.value
                        ? "bg-[#F97316]/15 text-[#F97316]"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Horizon / MC Version */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Target Version
              </p>
              <div className="space-y-1">
                {GAME_VERSIONS.map((v) => (
                  <button
                    key={v}
                    onClick={() => setGameVersion(gameVersion === v ? "" : v)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                      gameVersion === v
                        ? "bg-[#F97316]/15 text-[#F97316]"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Rust Runtime */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Rust Target / Runtime
              </p>
              <div className="space-y-1">
                {RUST_RUNTIMES.map((rt) => (
                  <button
                    key={rt}
                    onClick={() => setRuntime(runtime === rt ? "" : rt)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                      runtime === rt
                        ? "bg-[#F97316]/15 text-[#F97316] font-semibold"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
                    }`}
                  >
                    {rt}
                  </button>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Category
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(category === c ? "" : c)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                      category === c
                        ? "bg-[#F97316] text-white border-[#F97316]"
                        : "border-[#E5E7EB] dark:border-[#272B36] text-slate-600 dark:text-slate-300 hover:border-[#F97316]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* License */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                License
              </p>
              <div className="flex flex-wrap gap-1.5">
                {LICENSES.map((l) => (
                  <button
                    key={l}
                    onClick={() => setLicense(license === l ? "" : l)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors ${
                      license === l
                        ? "bg-[#F59E0B] text-slate-950 font-semibold border-[#F59E0B]"
                        : "border-[#E5E7EB] dark:border-[#272B36] text-slate-600 dark:text-slate-300 hover:border-[#F59E0B]"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Search & Grid */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name, slug, or description..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#1C2028] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#F97316]"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#1C2028] text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#F97316]"
            >
              <option value="downloads">Sort: Downloads</option>
              <option value="followers">Sort: Followers</option>
              <option value="updated">Sort: Recently Updated</option>
              <option value="newest">Sort: Newest</option>
              <option value="relevance">Sort: Relevance</option>
            </select>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-mono">
            {loading ? "Searching repository..." : `${total} project${total === 1 ? "" : "s"} found`}
          </p>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] animate-pulse"
                />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E7EB] dark:border-[#272B36] p-12 text-center">
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                No matching Horizon projects found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Try clearing a runtime or version filter to broaden your search.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
