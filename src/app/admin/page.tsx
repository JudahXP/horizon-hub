import React from "react";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "MODERATOR")) {
    redirect("/");
  }

  const [projects, reports] = await Promise.all([
    prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      take: 50,
      include: { owner: { select: { username: true } } },
    }),
    prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        project: { select: { id: true, slug: true, title: true } },
        reporter: { select: { username: true } },
      },
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <ShieldAlert className="w-7 h-7 text-[#F97316]" />
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Admin &amp; Moderation Panel
          </h1>
          <p className="text-xs text-slate-500">
            Role: <span className="font-mono text-[#F59E0B]">{session.user.role}</span>
          </p>
        </div>
      </div>

      <AdminClient projects={projects} reports={reports} />
    </div>
  );
}
