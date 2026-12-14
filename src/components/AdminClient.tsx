"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star, ShieldBan, CheckCircle, Flag } from "lucide-react";

interface AdminProps {
  projects: {
    id: string;
    slug: string;
    title: string;
    status: string;
    featured: boolean;
    projectType: string;
    owner: { username: string };
  }[];
  reports: {
    id: string;
    reason: string;
    details: string;
    status: string;
    project: { id: string; slug: string; title: string };
    reporter: { username: string };
  }[];
}

export function AdminClient({ projects: initialProjects, reports: initialReports }: AdminProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [reports, setReports] = useState(initialReports);

  const updateProject = async (projectId: string, patch: { status?: string; featured?: boolean }) => {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_project", projectId, ...patch }),
    });
    if (res.ok) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, ...patch } : p))
      );
    }
  };

  const resolveReport = async (reportId: string, status: "RESOLVED" | "DISMISSED") => {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolve_report", reportId, status }),
    });
    if (res.ok) {
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-4">
        <h2 className="text-lg font-bold">Project Review &amp; Featuring Queue</h2>
        <div className="divide-y divide-[#E5E7EB] dark:divide-[#272B36]">
          {projects.map((p) => (
            <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <Link href={`/project/${p.slug}`} className="font-bold hover:text-[#F97316]">
                  {p.title}
                </Link>
                <span className="ml-2 text-xs text-slate-500">by {p.owner.username}</span>
                <div className="flex gap-2 mt-1 text-[11px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-[#1C2028] text-slate-300">{p.status}</span>
                  <span className="px-2 py-0.5 rounded bg-[#F97316]/15 text-[#F97316]">{p.projectType}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => updateProject(p.id, { featured: !p.featured })}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    p.featured
                      ? "bg-[#F59E0B] text-slate-950 border-[#F59E0B]"
                      : "border-[#272B36] text-slate-400"
                  }`}
                >
                  <Star className="w-3.5 h-3.5" /> {p.featured ? "Featured" : "Feature"}
                </button>
                <button
                  onClick={() => updateProject(p.id, { status: "PUBLIC" })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 text-xs font-semibold"
                >
                  <CheckCircle className="w-3.5 h-3.5" /> Approve
                </button>
                <button
                  onClick={() => updateProject(p.id, { status: "REJECTED" })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EF4444]/15 text-[#EF4444] text-xs font-semibold"
                >
                  <ShieldBan className="w-3.5 h-3.5" /> Suspend
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Flag className="w-5 h-5 text-[#EF4444]" />
          Moderation Reports ({reports.filter((r) => r.status === "OPEN").length} open)
        </h2>
        {reports.length === 0 ? (
          <p className="text-sm text-slate-500">No reports in queue.</p>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#272B36]">
            {reports.map((r) => (
              <div key={r.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">
                    <Link href={`/project/${r.project.slug}`} className="text-[#F97316] hover:underline">
                      {r.project.title}
                    </Link>{" "}
                    — {r.reason}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Reported by {r.reporter.username}: {r.details}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#1C2028]">{r.status}</span>
                  {r.status === "OPEN" && (
                    <>
                      <button
                        onClick={() => resolveReport(r.id, "RESOLVED")}
                        className="px-3 py-1 rounded-lg bg-emerald-600/20 text-emerald-400 text-xs font-semibold"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => resolveReport(r.id, "DISMISSED")}
                        className="px-3 py-1 rounded-lg bg-slate-700 text-slate-200 text-xs font-semibold"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
