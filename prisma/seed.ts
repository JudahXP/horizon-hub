import { PrismaClient, ProjectType, ProjectStatus, VersionChannel, DependencyType, UserRole, MemberRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function fakeHash(seed: string, algo: "sha1" | "sha512") {
  return crypto.createHash(algo).update(seed).digest("hex");
}

async function main() {
  console.log("Seeding Horizon Hub database...");

  const passwordHash = await bcrypt.hash("horizon-demo-pass", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@horizonhub.dev" },
    update: {},
    create: {
      username: "horizon_admin",
      email: "admin@horizonhub.dev",
      passwordHash,
      name: "Horizon Core",
      role: UserRole.ADMIN,
      bio: "Core maintainer of the Horizon Rust ecosystem and Horizon Hub.",
      githubUrl: "https://github.com/horizon-rs",
      websiteUrl: "https://horizonhub.dev",
    },
  });

  const ferris = await prisma.user.upsert({
    where: { email: "ferris@horizonhub.dev" },
    update: {},
    create: {
      username: "ferris_dev",
      email: "ferris@horizonhub.dev",
      passwordHash,
      name: "Ferris Systems",
      role: UserRole.USER,
      bio: "Building zero-allocation Rust native mods & WASM plugins for Horizon.",
      githubUrl: "https://github.com/ferris-systems",
      discordHandle: "ferris#0001",
    },
  });

  const oxidize = await prisma.user.upsert({
    where: { email: "oxidize@horizonhub.dev" },
    update: {},
    create: {
      username: "oxidize_mod",
      email: "oxidize@horizonhub.dev",
      passwordHash,
      name: "Oxidize Labs",
      role: UserRole.MODERATOR,
      bio: "Community moderator and shader/rendering engineer.",
      githubUrl: "https://github.com/oxidize-labs",
    },
  });

  const projectsData = [
    {
      slug: "ferrite-core",
      title: "FerriteCore RS",
      summary: "Zero-copy chunk meshing and memory deduplication engine written in pure Rust.",
      description: `# FerriteCore RS

**FerriteCore RS** replaces legacy JVM-style blockstate allocation with a compact, cache-friendly Rust arena allocator for Horizon clients and servers.

## Key Features
- **Up to 48% lower RAM usage** on dense modpacks
- **SIMD-accelerated** chunk section palette compression
- **Lock-free** multi-threaded chunk meshing on \`Native x86_64\` and \`Native ARM64 (Apple Silicon)\`

\`\`\`toml
# horizon-mod.toml
[mod]
id = "ferrite-core"
version = "1.4.2"
runtime = "native"
\`\`\`

> [!TIP]
> Pair FerriteCore RS with **Solaris RT** for maximum frame-time stability.`,
      projectType: ProjectType.MOD,
      status: ProjectStatus.PUBLIC,
      featured: true,
      license: "MIT",
      categories: ["Optimization", "Library"],
      downloads: 184290,
      followersCount: 4120,
      ownerId: ferris.id,
      sourceUrl: "https://github.com/ferris-systems/ferrite-core-rs",
      issuesUrl: "https://github.com/ferris-systems/ferrite-core-rs/issues",
      version: {
        versionNumber: "1.4.2",
        name: "FerriteCore RS 1.4.2 (Horizon 0.1+)",
        changelog: "- Added Apple Silicon NEON SIMD palette encoder\n- Reduced chunk unload latency by 22%",
        channel: VersionChannel.RELEASE,
        gameVersions: ["Horizon 0.1+", "Java 26.3", "1.21.4"],
        runtimes: ["Native x86_64", "Native ARM64 (Apple Silicon)", "Client-Side", "Server-Side"],
        files: [
          {
            filename: "ferrite-core-1.4.2-x86_64.so",
            size: 2457600,
            primary: true,
            targetRuntime: "Native x86_64",
          },
          {
            filename: "ferrite-core-1.4.2-aarch64.dylib",
            size: 2310144,
            primary: false,
            targetRuntime: "Native ARM64 (Apple Silicon)",
          },
        ],
      },
    },
    {
      slug: "oxidize-net",
      title: "OxidizeNet",
      summary: "QUIC + Tokio async packet compression and tick-rate stabilizer for Horizon servers.",
      description: `# OxidizeNet

High-throughput networking stack built on **Quinn (QUIC)** and **Tokio** for Horizon dedicated servers.

- Eliminates head-of-line blocking on entity state updates
- Adaptive Zstd packet compression
- Built-in DDoS connection rate limiter`,
      projectType: ProjectType.MOD,
      status: ProjectStatus.PUBLIC,
      featured: true,
      license: "Apache-2.0",
      categories: ["Networking", "Optimization"],
      downloads: 92410,
      followersCount: 1980,
      ownerId: oxidize.id,
      sourceUrl: "https://github.com/oxidize-labs/oxidize-net",
      version: {
        versionNumber: "0.9.4-beta",
        name: "OxidizeNet 0.9.4 Beta",
        changelog: "- Switched Zstd dictionary to level 3 streaming\n- Fixed packet MTU edge case on IPv6",
        channel: VersionChannel.BETA,
        gameVersions: ["Horizon 0.1+", "1.21.4"],
        runtimes: ["Native x86_64", "Server-Side"],
        files: [
          {
            filename: "oxidize-net-0.9.4-beta-linux-x86_64.so",
            size: 1843200,
            primary: true,
            targetRuntime: "Native x86_64",
          },
        ],
      },
    },
    {
      slug: "wasm-claims",
      title: "WasmClaims",
      summary: "Sandboxed WebAssembly land claiming, grief protection, and permission zones.",
      description: `# WasmClaims

**WasmClaims** runs inside Horizon's Wasmtime sandbox, ensuring zero crashes and deterministic tick budgets.

## Commands
- \`/claim create\` — Claim the current chunk
- \`/claim trust <player>\` — Grant build access`,
      projectType: ProjectType.PLUGIN,
      status: ProjectStatus.PUBLIC,
      featured: true,
      license: "GPL-3.0",
      categories: ["Utility", "Worldgen"],
      downloads: 64120,
      followersCount: 1340,
      ownerId: ferris.id,
      version: {
        versionNumber: "2.1.0",
        name: "WasmClaims 2.1.0",
        changelog: "- Added SQLite & PostgreSQL claim persistence\n- Added interactive chunk boundary particles",
        channel: VersionChannel.RELEASE,
        gameVersions: ["Horizon 0.1+", "Java 26.3", "1.21.4", "1.20.1"],
        runtimes: ["WASM (Sandboxed)", "Server-Side"],
        files: [
          {
            filename: "wasm-claims-2.1.0.wasm",
            size: 512000,
            primary: true,
            targetRuntime: "WASM (Sandboxed)",
          },
        ],
      },
    },
    {
      slug: "horizon-performance",
      title: "Horizon Performance+",
      summary: "Curated Cloud Client modpack bundling FerriteCore RS, OxidizeNet, and Ember UI.",
      description: `# Horizon Performance+

The official reference modpack for **Cloud Client** and Horizon 0.1+. Designed for 300+ FPS out of the box with zero visual compromises.`,
      projectType: ProjectType.MODPACK,
      status: ProjectStatus.PUBLIC,
      featured: true,
      license: "MIT",
      categories: ["Optimization", "UI/HUD"],
      downloads: 128500,
      followersCount: 3450,
      ownerId: admin.id,
      version: {
        versionNumber: "1.0.0",
        name: "Horizon Performance+ 1.0.0",
        changelog: "- Initial release for Horizon 0.1+ & Cloud Client",
        channel: VersionChannel.RELEASE,
        gameVersions: ["Horizon 0.1+", "1.21.4"],
        runtimes: ["Client-Side", "Native x86_64", "Native ARM64 (Apple Silicon)"],
        files: [
          {
            filename: "horizon-performance-1.0.0.hzpack",
            size: 148000,
            primary: true,
            targetRuntime: "Client-Side",
          },
        ],
      },
    },
    {
      slug: "ember-ui",
      title: "Ember HUD & Icons",
      summary: "Crisp obsidian-and-amber minimalist interface overhaul for Horizon.",
      description: `# Ember HUD & Icons

A warm obsidian & molten amber UI resource pack tailored for modern high-DPI displays.`,
      projectType: ProjectType.RESOURCEPACK,
      status: ProjectStatus.PUBLIC,
      featured: false,
      license: "ARR",
      categories: ["UI/HUD"],
      downloads: 43200,
      followersCount: 890,
      ownerId: oxidize.id,
      version: {
        versionNumber: "1.2.0",
        name: "Ember HUD 1.2.0",
        changelog: "- Updated hotbar and inventory slots for 1.21.4",
        channel: VersionChannel.RELEASE,
        gameVersions: ["Horizon 0.1+", "1.21.4", "1.20.1"],
        runtimes: ["Client-Side"],
        files: [
          {
            filename: "ember-hud-1.2.0.zip",
            size: 3891200,
            primary: true,
            targetRuntime: "Client-Side",
          },
        ],
      },
    },
    {
      slug: "solaris-rt",
      title: "Solaris RT",
      summary: "Hardware-agnostic Vulkan/WGPU volumetric lighting and physically based water shader.",
      description: `# Solaris RT

Built specifically for Horizon's **WGPU** rendering pipeline. Delivers real-time volumetric fog, crisp sun shafts, and temporal anti-aliasing at high framerates.`,
      projectType: ProjectType.SHADER,
      status: ProjectStatus.PUBLIC,
      featured: true,
      license: "MIT",
      categories: ["Rendering"],
      downloads: 112900,
      followersCount: 2890,
      ownerId: oxidize.id,
      version: {
        versionNumber: "0.5.1-alpha",
        name: "Solaris RT 0.5.1 Alpha",
        changelog: "- Added WGPU Metal backend support for macOS Apple Silicon",
        channel: VersionChannel.ALPHA,
        gameVersions: ["Horizon 0.1+", "Java 26.3"],
        runtimes: ["Client-Side"],
        files: [
          {
            filename: "solaris-rt-0.5.1-alpha.zip",
            size: 1024000,
            primary: true,
            targetRuntime: "Client-Side",
          },
        ],
      },
    },
  ];

  const createdProjects: Record<string, string> = {};

  for (const p of projectsData) {
    const existing = await prisma.project.findUnique({ where: { slug: p.slug } });
    if (existing) {
      createdProjects[p.slug] = existing.id;
      continue;
    }

    const project = await prisma.project.create({
      data: {
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        description: p.description,
        projectType: p.projectType,
        status: p.status,
        featured: p.featured,
        license: p.license,
        categories: p.categories,
        downloads: p.downloads,
        followersCount: p.followersCount,
        ownerId: p.ownerId,
        sourceUrl: p.sourceUrl ?? null,
        issuesUrl: p.issuesUrl ?? null,
        members: {
          create: {
            userId: p.ownerId,
            role: MemberRole.OWNER,
            accepted: true,
          },
        },
        versions: {
          create: {
            versionNumber: p.version.versionNumber,
            name: p.version.name,
            changelog: p.version.changelog,
            channel: p.version.channel,
            gameVersions: p.version.gameVersions,
            runtimes: p.version.runtimes,
            downloads: p.downloads,
            files: {
              create: p.version.files.map((f) => ({
                filename: f.filename,
                url: `https://hub.example.com/demo-files/${f.filename}`,
                size: f.size,
                sha1: fakeHash(f.filename, "sha1"),
                sha512: fakeHash(f.filename, "sha512"),
                primary: f.primary,
                targetRuntime: f.targetRuntime,
              })),
            },
          },
        },
      },
      include: { versions: true },
    });

    createdProjects[p.slug] = project.id;

    // Seed 14 days of DownloadEvent rows for dashboard analytics
    const versionId = project.versions[0]?.id;
    if (versionId) {
      const events = [];
      for (let daysAgo = 0; daysAgo < 14; daysAgo++) {
        const count = Math.max(1, Math.floor(Math.random() * 6) + 1);
        for (let i = 0; i < count; i++) {
          const d = new Date();
          d.setDate(d.getDate() - daysAgo);
          events.push({ projectId: project.id, versionId, createdAt: d });
        }
      }
      await prisma.downloadEvent.createMany({ data: events });
    }
  }

  // Link Horizon Performance+ dependency on FerriteCore RS
  if (createdProjects["horizon-performance"] && createdProjects["ferrite-core"]) {
    const modpackVersion = await prisma.version.findFirst({
      where: { projectId: createdProjects["horizon-performance"] },
    });
    if (modpackVersion) {
      const existingDep = await prisma.versionDependency.findFirst({
        where: {
          versionId: modpackVersion.id,
          projectId: createdProjects["ferrite-core"],
        },
      });
      if (!existingDep) {
        await prisma.versionDependency.create({
          data: {
            versionId: modpackVersion.id,
            projectId: createdProjects["ferrite-core"],
            dependencyType: DependencyType.REQUIRED,
            versionRange: ">=1.4.0",
          },
        });
      }
    }
  }

  // Seed welcome notification for ferris
  const existingNotif = await prisma.notification.findFirst({ where: { userId: ferris.id } });
  if (!existingNotif) {
    await prisma.notification.create({
      data: {
        userId: ferris.id,
        type: "SYSTEM",
        title: "Welcome to Horizon Hub",
        message: "Your FerriteCore RS project has been featured on the Horizon Hub homepage!",
        link: "/project/ferrite-core",
      },
    });
  }

  console.log("Seed complete! Demo accounts (password: horizon-demo-pass):");
  console.log("  - admin@horizonhub.dev (ADMIN)");
  console.log("  - ferris@horizonhub.dev (CREATOR)");
  console.log("  - oxidize@horizonhub.dev (MODERATOR)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
