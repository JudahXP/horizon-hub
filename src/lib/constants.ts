import { ProjectType } from "@prisma/client";

export const PROJECT_TYPES: { value: ProjectType; label: string; slug: string; description: string }[] = [
  { value: "MOD", label: "Rust Native Mod", slug: "mods", description: "Compiled native .so/.dylib/.dll Horizon modules" },
  { value: "PLUGIN", label: "WASM Plugin", slug: "plugins", description: "Sandboxed WebAssembly server & client plugins" },
  { value: "MODPACK", label: "Horizon Modpack", slug: "modpacks", description: "Curated .hzpack & .mrpack mod bundles" },
  { value: "RESOURCEPACK", label: "Resource Pack", slug: "resourcepacks", description: "Textures, audio, and UI overhauls" },
  { value: "SHADER", label: "Shader", slug: "shaders", description: "WGPU & Vulkan rendering pipelines" },
];

export const ROUTE_TO_PROJECT_TYPE: Record<string, ProjectType> = {
  mods: "MOD",
  plugins: "PLUGIN",
  modpacks: "MODPACK",
  resourcepacks: "RESOURCEPACK",
  shaders: "SHADER",
};

export const GAME_VERSIONS = ["Horizon 0.1+", "Java 26.3", "1.21.4", "1.20.1"] as const;

export const RUST_RUNTIMES = [
  "WASM (Sandboxed)",
  "Native x86_64",
  "Native ARM64 (Apple Silicon)",
  "Server-Side",
  "Client-Side",
] as const;

export const CATEGORIES = [
  "Optimization",
  "Rendering",
  "Worldgen",
  "Networking",
  "Combat",
  "UI/HUD",
  "Utility",
  "Library",
] as const;

export const LICENSES = ["MIT", "Apache-2.0", "GPL-3.0", "ARR"] as const;

export const PAT_SCOPES = [
  { id: "read:projects", label: "Read Projects & Private Drafts" },
  { id: "write:versions", label: "Publish & Manage Versions" },
  { id: "manage:profile", label: "Manage Profile & Tokens" },
] as const;

export function formatDownloads(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
