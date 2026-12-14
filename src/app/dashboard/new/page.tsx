"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Upload, Eye, Edit3 } from "lucide-react";
import { CATEGORIES, LICENSES, PROJECT_TYPES } from "@/lib/constants";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

export default function NewProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugStatus, setSlugStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [projectType, setProjectType] = useState("MOD");
  const [status, setStatus] = useState("PUBLIC");
  const [license, setLicense] = useState("MIT");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("# Overview\n\nDescribe your Rust mod or WASM plugin here...");
  const [previewTab, setPreviewTab] = useState<"edit" | "preview">("edit");
  const [categories, setCategories] = useState<string[]>(["Optimization"]);
  const [iconUrl, setIconUrl] = useState<string | null>(null);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug || slug.length < 3) {
      setSlugStatus("idle");
      return;
    }
    setSlugStatus("checking");
    const t = setTimeout(async () => {
      const res = await fetch(`/api/projects/check-slug?slug=${encodeURIComponent(slug)}`);
      const data = await res.json();
      setSlugStatus(data.available ? "available" : "taken");
    }, 300);
    return () => clearTimeout(t);
  }, [slug]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
      );
    }
  };

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingIcon(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "icons");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) setIconUrl(data.url);
    } finally {
      setUploadingIcon(false);
    }
  };

  const toggleCategory = (cat: string) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : prev.length < 5 ? [...prev, cat] : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          projectType,
          status,
          license,
          summary,
          description,
          categories,
          iconUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message || data.error || "Failed to create project");
        setSubmitting(false);
        return;
      }
      router.push(`/dashboard/${data.project.slug}`);
    } catch {
      setError("Network error");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-6">
        Create New Project
      </h1>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
              Project Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. FerriteCore RS"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
              URL Slug
            </label>
            <div className="relative">
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="ferrite-core"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm font-mono pr-10"
              />
              {slugStatus === "available" && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3 top-3" />
              )}
              {slugStatus === "taken" && (
                <XCircle className="w-4 h-4 text-[#EF4444] absolute right-3 top-3" />
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
              Project Type
            </label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            >
              {PROJECT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
              Visibility
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            >
              <option value="PUBLIC">Public</option>
              <option value="UNLISTED">Unlisted</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
              License
            </label>
            <select
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm font-mono"
            >
              {LICENSES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
            Project Icon
          </label>
          <div className="flex items-center gap-4">
            {iconUrl && (
              <img src={iconUrl} alt="Icon preview" className="w-14 h-14 rounded-xl object-cover border border-[#272B36]" />
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-xs font-semibold cursor-pointer hover:border-[#F97316]">
              <Upload className="w-4 h-4 text-[#F97316]" />
              {uploadingIcon ? "Uploading..." : "Upload Icon PNG/SVG"}
              <input type="file" accept="image/*" onChange={handleIconUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
            Short Summary
          </label>
          <input
            required
            minLength={10}
            maxLength={200}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="One-sentence pitch for search cards..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
            Categories (up to 5)
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => toggleCategory(c)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  categories.includes(c)
                    ? "bg-[#F97316] text-white border-[#F97316]"
                    : "border-[#E5E7EB] dark:border-[#272B36] text-slate-500"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold uppercase text-slate-500">
              Description (GitHub-Flavored Markdown)
            </label>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setPreviewTab("edit")}
                className={`px-2.5 py-1 rounded text-xs font-medium inline-flex items-center gap-1 ${
                  previewTab === "edit" ? "bg-[#F97316] text-white" : "text-slate-500"
                }`}
              >
                <Edit3 className="w-3 h-3" /> Write
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("preview")}
                className={`px-2.5 py-1 rounded text-xs font-medium inline-flex items-center gap-1 ${
                  previewTab === "preview" ? "bg-[#F97316] text-white" : "text-slate-500"
                }`}
              >
                <Eye className="w-3 h-3" /> Preview
              </button>
            </div>
          </div>

          {previewTab === "edit" ? (
            <textarea
              required
              rows={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm font-mono"
            />
          ) : (
            <div className="p-4 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#0D0F12] min-h-[220px]">
              <MarkdownRenderer content={description} />
            </div>
          )}
        </div>

        {error && <p className="text-sm text-[#EF4444] font-medium">{error}</p>}

        <button
          type="submit"
          disabled={submitting || slugStatus === "taken"}
          className="w-full py-3 rounded-xl bg-[#F97316] hover:bg-[#FB923C] disabled:opacity-50 text-white font-bold text-sm transition-colors"
        >
          {submitting ? "Creating Project..." : "Create Project & Continue to Releases"}
        </button>
      </form>
    </div>
  );
}
