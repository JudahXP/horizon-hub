"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Download,
  Heart,
  FileText,
  Layers,
  Image as ImageIcon,
  GitBranch,
  Copy,
  Check,
  X,
  ChevronDown,
  Flag,
} from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { formatBytes, formatDownloads, timeAgo } from "@/lib/constants";

interface VersionFileItem {
  id: string;
  filename: string;
  url: string;
  size: number;
  sha1: string;
  sha512: string;
  primary: boolean;
  targetRuntime: string | null;
}

interface DependencyItem {
  id: string;
  dependencyType: "REQUIRED" | "OPTIONAL" | "INCOMPATIBLE" | "EMBEDDED";
  versionRange: string | null;
  project: { id: string; slug: string; title: string; iconUrl: string | null };
}

interface VersionItem {
  id: string;
  versionNumber: string;
  name: string;
  changelog: string;
  channel: "RELEASE" | "BETA" | "ALPHA";
  gameVersions: string[];
  runtimes: string[];
  downloads: number;
  publishedAt: string;
  files: VersionFileItem[];
  dependencies: DependencyItem[];
}

interface GalleryItem {
  id: string;
  url: string;
  title: string | null;
  description: string | null;
}

interface ProjectDetailProps {
  project: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    description: string;
    projectType: string;
    iconUrl: string | null;
    downloads: number;
    followersCount: number;
    owner: { username: string; name: string | null };
    versions: VersionItem[];
    gallery: GalleryItem[];
  };
  initialFollowing: boolean;
  isAuthenticated: boolean;
}

function channelBadge(channel: string) {
  if (channel === "RELEASE") return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  if (channel === "BETA") return "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30";
  return "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30";
}

export function ProjectDetailClient({
  project,
  initialFollowing,
  isAuthenticated,
}: ProjectDetailProps) {
  const [tab, setTab] = useState<"description" | "versions" | "gallery" | "dependencies">("description");
  const [following, setFollowing] = useState(initialFollowing);
  const [followersCount, setFollowersCount] = useState(project.followersCount);
  const [channelFilter, setChannelFilter] = useState<string>("ALL");
  const [runtimeFilter, setRuntimeFilter] = useState<string>("ALL");
  const [changelogModal, setChangelogModal] = useState<VersionItem | null>(null);
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Malicious binary / security issue");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSent, setReportSent] = useState(false);

  const latestVersion = project.versions[0];
  const latestFiles = latestVersion?.files || [];

  const detectPreferredFile = (): VersionFileItem | undefined => {
    if (latestFiles.length === 0) return undefined;
    if (typeof navigator !== "undefined") {
      const ua = navigator.userAgent.toLowerCase();
      if (ua.includes("mac") && ua.includes("arm")) {
        const arm = latestFiles.find((f) => f.targetRuntime?.includes("ARM64"));
        if (arm) return arm;
      }
    }
    return latestFiles.find((f) => f.primary) || latestFiles[0];
  };

  const preferredFile = detectPreferredFile();

  const toggleFollow = async () => {
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }
    const res = await fetch(`/api/projects/${project.slug}/follow`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setFollowing(data.following);
      setFollowersCount(data.followersCount);
    }
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 1800);
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: project.id,
        reason: reportReason,
        details: reportDetails,
      }),
    });
    if (res.ok) {
      setReportSent(true);
      setTimeout(() => {
        setReportOpen(false);
        setReportSent(false);
        setReportDetails("");
      }, 1500);
    }
  };

  const filteredVersions = project.versions.filter((v) => {
    if (channelFilter !== "ALL" && v.channel !== channelFilter) return false;
    if (runtimeFilter !== "ALL" && !v.runtimes.includes(runtimeFilter)) return false;
    return true;
  });

  const allDependencies = project.versions.flatMap((v) => v.dependencies);
  const uniqueDependencies = Array.from(
    new Map(allDependencies.map((d) => [`${d.project.id}-${d.dependencyType}`, d])).values()
  );

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            {project.iconUrl ? (
              <img
                src={project.iconUrl}
                alt={project.title}
                className="w-20 h-20 rounded-2xl object-cover border border-[#E5E7EB] dark:border-[#272B36]"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#F97316] to-[#F59E0B] flex items-center justify-center text-white text-2xl font-extrabold shrink-0">
                {project.title.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {project.title}
                </h1>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#F97316]/15 text-[#F97316] border border-[#F97316]/30">
                  {project.projectType}
                </span>
              </div>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                {project.summary}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <Link
                  href={`/user/${project.owner.username}`}
                  className="font-semibold text-slate-800 dark:text-slate-200 hover:text-[#F97316]"
                >
                  by {project.owner.username}
                </Link>
                <span className="inline-flex items-center gap-1">
                  <Download className="w-3.5 h-3.5 text-[#F97316]" />
                  <strong className="text-slate-800 dark:text-slate-200">
                    {formatDownloads(project.downloads)}
                  </strong>{" "}
                  downloads
                </span>
                <span className="inline-flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-[#EF4444]" />
                  <strong className="text-slate-800 dark:text-slate-200">
                    {formatDownloads(followersCount)}
                  </strong>{" "}
                  followers
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={toggleFollow}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                following
                  ? "bg-[#EF4444]/10 border-[#EF4444]/40 text-[#EF4444]"
                  : "border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-slate-700 dark:text-slate-200 hover:border-[#F97316]"
              }`}
            >
              <Heart className={`w-4 h-4 ${following ? "fill-current" : ""}`} />
              {following ? "Following" : "Follow"}
            </button>

            {preferredFile && (
              <div className="relative flex">
                <a
                  href={`/api/download/${preferredFile.id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-l-xl bg-[#F97316] hover:bg-[#FB923C] active:bg-[#EA580C] text-white text-sm font-bold transition-colors shadow-lg shadow-[#F97316]/20"
                >
                  <Download className="w-4 h-4" />
                  <span>Download {latestVersion?.versionNumber}</span>
                </a>
                {latestFiles.length > 1 && (
                  <button
                    onClick={() => setDownloadMenuOpen((o) => !o)}
                    aria-label="Choose target build"
                    className="px-2.5 py-2.5 rounded-r-xl bg-[#EA580C] hover:bg-[#F97316] text-white border-l border-white/20"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                )}
                {downloadMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-[#272B36] bg-[#1C2028] shadow-xl p-2 z-30">
                    <p className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-400">
                      Select Target Build
                    </p>
                    {latestFiles.map((f) => (
                      <a
                        key={f.id}
                        href={`/api/download/${f.id}`}
                        className="block px-3 py-2 rounded-lg hover:bg-[#272B36] text-xs text-slate-200"
                      >
                        <div className="font-mono font-semibold truncate">{f.filename}</div>
                        <div className="text-slate-400 mt-0.5">
                          {f.targetRuntime || "Universal"} · {formatBytes(f.size)}
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {isAuthenticated && (
              <button
                onClick={() => setReportOpen(true)}
                title="Report project"
                className="p-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] text-slate-500 hover:text-[#EF4444]"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 pt-4 border-t border-[#E5E7EB] dark:border-[#272B36] flex flex-wrap gap-2">
          {[
            { id: "description", label: "Description", Icon: FileText },
            { id: "versions", label: `Versions (${project.versions.length})`, Icon: Layers },
            { id: "gallery", label: `Gallery (${project.gallery.length})`, Icon: ImageIcon },
            { id: "dependencies", label: `Dependencies (${uniqueDependencies.length})`, Icon: GitBranch },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                tab === id
                  ? "bg-[#F97316] text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {tab === "description" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 sm:p-8">
          <MarkdownRenderer content={project.description} />
        </div>
      )}

      {tab === "versions" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-4">
          <div className="flex flex-wrap gap-3">
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-xs font-medium"
            >
              <option value="ALL">All Channels</option>
              <option value="RELEASE">Release</option>
              <option value="BETA">Beta</option>
              <option value="ALPHA">Alpha</option>
            </select>

            <select
              value={runtimeFilter}
              onChange={(e) => setRuntimeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-xs font-medium"
            >
              <option value="ALL">All Runtimes</option>
              <option value="WASM (Sandboxed)">WASM (Sandboxed)</option>
              <option value="Native x86_64">Native x86_64</option>
              <option value="Native ARM64 (Apple Silicon)">Native ARM64 (Apple Silicon)</option>
              <option value="Server-Side">Server-Side</option>
              <option value="Client-Side">Client-Side</option>
            </select>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#272B36]">
            {filteredVersions.map((v) => (
              <div key={v.id} className="py-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${channelBadge(v.channel)}`}>
                        {v.channel}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">{v.name}</span>
                      <span className="font-mono text-xs text-slate-500">{v.versionNumber}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {v.gameVersions.map((gv) => (
                        <span key={gv} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1C2028] font-mono text-[11px]">
                          {gv}
                        </span>
                      ))}
                      {v.runtimes.map((rt) => (
                        <span key={rt} className="px-2 py-0.5 rounded bg-[#F59E0B]/10 text-[#F59E0B] font-mono text-[11px]">
                          {rt}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{timeAgo(v.publishedAt)}</span>
                    <button
                      onClick={() => setChangelogModal(v)}
                      className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#272B36] hover:border-[#F97316] font-medium text-slate-700 dark:text-slate-200"
                    >
                      Changelog
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {v.files.map((f) => (
                    <div
                      key={f.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#1C2028] border border-[#E5E7EB] dark:border-[#272B36]"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {f.filename}
                        </div>
                        <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-3 mt-0.5">
                          <span>{formatBytes(f.size)}</span>
                          <span>{f.targetRuntime || "Universal"}</span>
                          <button
                            onClick={() => copyHash(f.sha512)}
                            className="inline-flex items-center gap-1 font-mono hover:text-[#F97316]"
                          >
                            {copiedHash === f.sha512 ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" /> Copied SHA-512
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> SHA-512: {f.sha512.slice(0, 14)}...
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <a
                        href={`/api/download/${f.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F97316] hover:bg-[#FB923C] text-white text-xs font-semibold shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "gallery" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6">
          {project.gallery.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No gallery screenshots uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {project.gallery.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setLightbox(img)}
                  className="group text-left rounded-xl overflow-hidden border border-[#E5E7EB] dark:border-[#272B36] hover:border-[#F97316]"
                >
                  <img src={img.url} alt={img.title || "Screenshot"} className="w-full h-48 object-cover" />
                  {(img.title || img.description) && (
                    <div className="p-3">
                      {img.title && <p className="font-semibold text-sm">{img.title}</p>}
                      {img.description && <p className="text-xs text-slate-500 mt-0.5">{img.description}</p>}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "dependencies" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-3">
          {uniqueDependencies.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No external dependencies declared.</p>
          ) : (
            uniqueDependencies.map((dep) => (
              <Link
                key={`${dep.project.id}-${dep.dependencyType}`}
                href={`/project/${dep.project.slug}`}
                className="flex items-center justify-between p-4 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] hover:border-[#F97316]"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{dep.project.title}</p>
                  <p className="text-xs font-mono text-slate-500">
                    {dep.versionRange ? `Constraint: ${dep.versionRange}` : "Any compatible version"}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#F97316]/15 text-[#F97316]">
                  {dep.dependencyType}
                </span>
              </Link>
            ))
          )}
        </div>
      )}

      {/* Changelog Modal */}
      {changelogModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-2xl border border-[#272B36] bg-[#14171D] p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white">{changelogModal.name} Changelog</h3>
              <button onClick={() => setChangelogModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <MarkdownRenderer content={changelogModal.changelog || "_No changelog provided._"} />
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div className="max-w-4xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end">
              <button onClick={() => setLightbox(null)} className="text-white p-1">
                <X className="w-6 h-6" />
              </button>
            </div>
            <img src={lightbox.url} alt={lightbox.title || ""} className="w-full max-h-[75vh] object-contain rounded-xl" />
            {lightbox.title && <p className="text-center text-white font-semibold">{lightbox.title}</p>}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={submitReport}
            className="max-w-md w-full rounded-2xl border border-[#272B36] bg-[#14171D] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">Report Project</h3>
              <button type="button" onClick={() => setReportOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#1C2028] border border-[#272B36] text-sm text-white"
            >
              <option>Malicious binary / security issue</option>
              <option>License / copyright violation</option>
              <option>Spam or misleading description</option>
            </select>
            <textarea
              required
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Provide details for moderators..."
              className="w-full px-3 py-2 rounded-lg bg-[#1C2028] border border-[#272B36] text-sm text-white"
            />
            {reportSent ? (
              <p className="text-sm text-emerald-400 font-medium">Report submitted to moderators.</p>
            ) : (
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#EF4444] text-white font-semibold text-sm"
              >
                Submit Report
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
