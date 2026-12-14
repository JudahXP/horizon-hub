"use client";

import React, { useState } from "react";
import { Upload, Users, Image as ImageIcon, BarChart3, Layers, Trash2, Check } from "lucide-react";
import { GAME_VERSIONS, RUST_RUNTIMES, formatBytes } from "@/lib/constants";
import { AnalyticsChart, DailyPoint } from "./AnalyticsChart";

interface ManageProps {
  project: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    status: string;
    downloads: number;
    members: { id: string; userId: string; role: string; user: { username: string } }[];
    gallery: { id: string; url: string; title: string | null }[];
    versions: { id: string; versionNumber: string; name: string; channel: string; downloads: number }[];
  };
  availableDeps: { id: string; slug: string; title: string }[];
  chart7d: DailyPoint[];
  chart30d: DailyPoint[];
}

export function ProjectManageClient({
  project,
  availableDeps,
  chart7d,
  chart30d,
}: ManageProps) {
  const [tab, setTab] = useState<"release" | "team" | "gallery" | "analytics">("release");
  const [analyticsWindow, setAnalyticsWindow] = useState<"7d" | "30d">("30d");

  // Version Publisher state
  const [versionNumber, setVersionNumber] = useState("");
  const [versionName, setVersionName] = useState("");
  const [channel, setChannel] = useState<"RELEASE" | "BETA" | "ALPHA">("RELEASE");
  const [changelog, setChangelog] = useState("");
  const [gameVersions, setGameVersions] = useState<string[]>(["Horizon 0.1+"]);
  const [runtimes, setRuntimes] = useState<string[]>(["Native x86_64"]);
  const [uploadedFiles, setUploadedFiles] = useState<
    { filename: string; url: string; size: number; sha1: string; sha512: string; targetRuntime: string }[]
  >([]);
  const [targetRuntimeForUpload, setTargetRuntimeForUpload] = useState("Native x86_64");
  const [depId, setDepId] = useState("");
  const [depType, setDepType] = useState<"REQUIRED" | "OPTIONAL" | "INCOMPATIBLE">("REQUIRED");
  const [uploadingFile, setUploadingFile] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [releaseMsg, setReleaseMsg] = useState("");

  // Team state
  const [members, setMembers] = useState(project.members);
  const [inviteUsername, setInviteUsername] = useState("");
  const [inviteRole, setInviteRole] = useState("MAINTAINER");
  const [teamMsg, setTeamMsg] = useState("");

  // Gallery state
  const [gallery, setGallery] = useState(project.gallery);
  const [galleryTitle, setGalleryTitle] = useState("");
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleBinaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", `releases/${project.slug}`);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setUploadedFiles((prev) => [
          ...prev,
          { ...data, targetRuntime: targetRuntimeForUpload },
        ]);
      }
    } finally {
      setUploadingFile(false);
    }
  };

  const publishVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedFiles.length === 0) return;
    setPublishing(true);
    setReleaseMsg("");
    try {
      const res = await fetch(`/api/projects/${project.slug}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          versionNumber,
          name: versionName || `${project.title} ${versionNumber}`,
          changelog,
          channel,
          gameVersions,
          runtimes,
          files: uploadedFiles.map((f, idx) => ({ ...f, primary: idx === 0 })),
          dependencies: depId ? [{ projectId: depId, dependencyType: depType }] : [],
        }),
      });
      if (res.ok) {
        setReleaseMsg("Version published and followers notified!");
        setVersionNumber("");
        setVersionName("");
        setChangelog("");
        setUploadedFiles([]);
      } else {
        const d = await res.json();
        setReleaseMsg(d.error || "Failed to publish version");
      }
    } finally {
      setPublishing(false);
    }
  };

  const inviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamMsg("");
    const res = await fetch(`/api/projects/${project.slug}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: inviteUsername, role: inviteRole }),
    });
    const data = await res.json();
    if (res.ok) {
      setMembers((prev) => {
        const filtered = prev.filter((m) => m.userId !== data.member.userId);
        return [...filtered, data.member];
      });
      setInviteUsername("");
      setTeamMsg("Collaborator added!");
    } else {
      setTeamMsg(data.error || "Failed to add member");
    }
  };

  const removeMember = async (userId: string) => {
    const res = await fetch(`/api/projects/${project.slug}/members?userId=${userId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMembers((prev) => prev.filter((m) => m.userId !== userId));
    }
  };

  const uploadGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGallery(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", `gallery/${project.slug}`);
      const up = await fetch("/api/upload", { method: "POST", body: fd });
      const upData = await up.json();
      if (up.ok) {
        const res = await fetch(`/api/projects/${project.slug}/gallery`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: upData.url, title: galleryTitle || file.name }),
        });
        const data = await res.json();
        if (res.ok) {
          setGallery((prev) => [...prev, data.image]);
          setGalleryTitle("");
        }
      }
    } finally {
      setUploadingGallery(false);
    }
  };

  const deleteGalleryImage = async (imageId: string) => {
    const res = await fetch(`/api/projects/${project.slug}/gallery?imageId=${imageId}`, {
      method: "DELETE",
    });
    if (res.ok) setGallery((prev) => prev.filter((g) => g.id !== imageId));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[#E5E7EB] dark:border-[#272B36] pb-3">
        {[
          { id: "release", label: "Publish Release", Icon: Layers },
          { id: "team", label: "Team & Permissions", Icon: Users },
          { id: "gallery", label: "Gallery", Icon: ImageIcon },
          { id: "analytics", label: "Analytics", Icon: BarChart3 },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
              tab === id
                ? "bg-[#F97316] text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "release" && (
        <form
          onSubmit={publishVersion}
          className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-5"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Publish New Version</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              required
              value={versionNumber}
              onChange={(e) => setVersionNumber(e.target.value)}
              placeholder="Version (e.g. 1.5.0)"
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm font-mono"
            />
            <input
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              placeholder="Release Title (optional)"
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as typeof channel)}
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            >
              <option value="RELEASE">Release</option>
              <option value="BETA">Beta</option>
              <option value="ALPHA">Alpha</option>
            </select>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-slate-500 mb-2">Target Horizon / MC Versions</p>
            <div className="flex flex-wrap gap-2">
              {GAME_VERSIONS.map((v) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => toggleItem(gameVersions, setGameVersions, v)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono border ${
                    gameVersions.includes(v)
                      ? "bg-[#F97316] text-white border-[#F97316]"
                      : "border-[#E5E7EB] dark:border-[#272B36] text-slate-500"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-slate-500 mb-2">Supported Rust Runtimes</p>
            <div className="flex flex-wrap gap-2">
              {RUST_RUNTIMES.map((rt) => (
                <button
                  type="button"
                  key={rt}
                  onClick={() => toggleItem(runtimes, setRuntimes, rt)}
                  className={`px-3 py-1 rounded-lg text-xs border ${
                    runtimes.includes(rt)
                      ? "bg-[#F59E0B] text-slate-950 font-semibold border-[#F59E0B]"
                      : "border-[#E5E7EB] dark:border-[#272B36] text-slate-500"
                  }`}
                >
                  {rt}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-dashed border-[#E5E7EB] dark:border-[#272B36] space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={targetRuntimeForUpload}
                onChange={(e) => setTargetRuntimeForUpload(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-xs"
              >
                {RUST_RUNTIMES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1C2028] border border-[#272B36] text-xs font-semibold text-white cursor-pointer hover:border-[#F97316]">
                <Upload className="w-4 h-4 text-[#F97316]" />
                {uploadingFile ? "Uploading & Hashing..." : "Upload Artifact (.wasm, .so, .dylib, .dll, .hzpack)"}
                <input
                  type="file"
                  accept=".wasm,.so,.dylib,.dll,.mrpack,.hzpack,.zip,.jar"
                  onChange={handleBinaryUpload}
                  className="hidden"
                />
              </label>
            </div>
            {uploadedFiles.map((f, idx) => (
              <div key={idx} className="text-xs font-mono bg-[#0D0F12] p-2.5 rounded-lg border border-[#272B36]">
                <div className="text-white font-semibold">
                  {f.filename} ({formatBytes(f.size)}) — {f.targetRuntime}
                </div>
                <div className="text-slate-400 truncate">SHA-512: {f.sha512}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={depId}
              onChange={(e) => setDepId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            >
              <option value="">Optional Dependency Project...</option>
              {availableDeps.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.slug})
                </option>
              ))}
            </select>
            <select
              value={depType}
              onChange={(e) => setDepType(e.target.value as typeof depType)}
              className="px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            >
              <option value="REQUIRED">Required</option>
              <option value="OPTIONAL">Optional</option>
              <option value="INCOMPATIBLE">Incompatible</option>
            </select>
          </div>

          <textarea
            rows={4}
            value={changelog}
            onChange={(e) => setChangelog(e.target.value)}
            placeholder="Release changelog (Markdown supported)..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm font-mono"
          />

          {releaseMsg && (
            <p className="text-sm text-emerald-400 flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {releaseMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={publishing || uploadedFiles.length === 0}
            className="px-6 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#FB923C] disabled:opacity-50 text-white font-bold text-sm"
          >
            {publishing ? "Publishing..." : "Publish Release"}
          </button>
        </form>
      )}

      {tab === "team" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Collaborators &amp; Roles</h2>
          <form onSubmit={inviteMember} className="flex flex-wrap gap-3">
            <input
              required
              value={inviteUsername}
              onChange={(e) => setInviteUsername(e.target.value)}
              placeholder="Username to invite..."
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            >
              <option value="MAINTAINER">Maintainer</option>
              <option value="UPLOADER">Uploader</option>
              <option value="OWNER">Owner</option>
            </select>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#F97316] text-white text-sm font-semibold"
            >
              Invite
            </button>
          </form>
          {teamMsg && <p className="text-xs text-[#F59E0B]">{teamMsg}</p>}
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#272B36]">
            {members.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm">{m.user.username}</span>
                  <span className="ml-2 px-2 py-0.5 rounded text-[11px] font-mono bg-[#F97316]/15 text-[#F97316]">
                    {m.role}
                  </span>
                </div>
                {m.role !== "OWNER" && (
                  <button
                    onClick={() => removeMember(m.userId)}
                    className="text-xs text-[#EF4444] hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "gallery" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Gallery Manager</h2>
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={galleryTitle}
              onChange={(e) => setGalleryTitle(e.target.value)}
              placeholder="Screenshot caption (optional)"
              className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F97316] text-white text-sm font-semibold cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploadingGallery ? "Uploading..." : "Upload Screenshot"}
              <input type="file" accept="image/*" onChange={uploadGalleryImage} className="hidden" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {gallery.map((g) => (
              <div key={g.id} className="rounded-xl overflow-hidden border border-[#272B36] bg-[#1C2028]">
                <img src={g.url} alt={g.title || ""} className="w-full h-36 object-cover" />
                <div className="p-2.5 flex items-center justify-between text-xs">
                  <span className="truncate">{g.title || "Untitled"}</span>
                  <button onClick={() => deleteGalleryImage(g.id)} className="text-[#EF4444]">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "analytics" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Download Analytics (All-Time: {project.downloads.toLocaleString()})
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setAnalyticsWindow("7d")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  analyticsWindow === "7d" ? "bg-[#F97316] text-white" : "bg-[#1C2028] text-slate-300"
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setAnalyticsWindow("30d")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  analyticsWindow === "30d" ? "bg-[#F97316] text-white" : "bg-[#1C2028] text-slate-300"
                }`}
              >
                30 Days
              </button>
            </div>
          </div>
          <AnalyticsChart
            data={analyticsWindow === "7d" ? chart7d : chart30d}
            title={`Downloads over last ${analyticsWindow === "7d" ? "7" : "30"} days`}
          />
        </div>
      )}
    </div>
  );
}
