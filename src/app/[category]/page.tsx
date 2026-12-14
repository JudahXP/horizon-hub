import React from "react";
import { notFound } from "next/navigation";
import { ROUTE_TO_PROJECT_TYPE, PROJECT_TYPES } from "@/lib/constants";
import { BrowseClient } from "@/components/BrowseClient";

export default async function CategoryBrowsePage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const { category } = await params;
  const sp = await searchParams;
  const projectType = ROUTE_TO_PROJECT_TYPE[category];

  if (!projectType) {
    notFound();
  }

  const meta = PROJECT_TYPES.find((t) => t.value === projectType);

  return (
    <div>
      <div className="border-b border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Browse {meta?.label}s
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {meta?.description}
          </p>
        </div>
      </div>
      <BrowseClient
        initialType={projectType}
        initialQuery={sp.q || ""}
        initialSort={sp.sort || "downloads"}
      />
    </div>
  );
}
