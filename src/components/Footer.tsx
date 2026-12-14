import React from "react";
import Link from "next/link";
import { HorizonLogo } from "./HorizonLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <HorizonLogo className="w-7 h-7" />
          <div>
            <p className="font-semibold text-sm text-slate-900 dark:text-white">
              Horizon Hub
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Self-hosted Rust &amp; WASM mod repository for the Horizon ecosystem.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
          <Link href="/mods" className="hover:text-[#F97316] transition-colors">
            Browse Mods
          </Link>
          <Link href="/plugins" className="hover:text-[#F97316] transition-colors">
            WASM Plugins
          </Link>
          <Link href="/dashboard" className="hover:text-[#F97316] transition-colors">
            Creator Dashboard
          </Link>
          <Link href="/api/v2/search" className="font-mono text-xs hover:text-[#F97316] transition-colors">
            API v2
          </Link>
          <Link href="/api/health" className="font-mono text-xs hover:text-[#F97316] transition-colors">
            Status
          </Link>
        </div>
      </div>
    </footer>
  );
}
