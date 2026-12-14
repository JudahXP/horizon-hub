import { z } from "zod";

export const createProjectSchema = z.object({
  slug: z
    .string()
    .min(3)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  title: z.string().min(2).max(80),
  summary: z.string().min(10).max(200),
  description: z.string().min(10),
  projectType: z.enum(["MOD", "PLUGIN", "MODPACK", "RESOURCEPACK", "SHADER"]),
  status: z.enum(["DRAFT", "UNLISTED", "PUBLIC"]).default("DRAFT"),
  license: z.string().min(2).max(32).default("MIT"),
  categories: z.array(z.string()).min(1).max(5),
  iconUrl: z.string().url().optional().nullable(),
  sourceUrl: z.string().url().optional().or(z.literal("")),
  issuesUrl: z.string().url().optional().or(z.literal("")),
  discordUrl: z.string().url().optional().or(z.literal("")),
  wikiUrl: z.string().url().optional().or(z.literal("")),
});

export const createVersionSchema = z.object({
  versionNumber: z.string().min(1).max(32),
  name: z.string().min(1).max(100),
  changelog: z.string().default(""),
  channel: z.enum(["RELEASE", "BETA", "ALPHA"]).default("RELEASE"),
  gameVersions: z.array(z.string()).min(1),
  runtimes: z.array(z.string()).min(1),
  files: z
    .array(
      z.object({
        filename: z.string().min(1),
        url: z.string().url(),
        size: z.number().int().nonnegative(),
        sha1: z.string().length(40),
        sha512: z.string().length(128),
        primary: z.boolean().default(false),
        targetRuntime: z.string().optional().nullable(),
      })
    )
    .min(1),
  dependencies: z
    .array(
      z.object({
        projectId: z.string(),
        dependencyType: z.enum(["REQUIRED", "OPTIONAL", "INCOMPATIBLE", "EMBEDDED"]),
        versionRange: z.string().optional().nullable(),
      })
    )
    .optional()
    .default([]),
});

export const createTokenSchema = z.object({
  name: z.string().min(2).max(64),
  scopes: z.array(z.enum(["read:projects", "write:versions", "manage:profile"])).min(1),
  expiresInDays: z.number().int().min(1).max(365).optional(),
});
