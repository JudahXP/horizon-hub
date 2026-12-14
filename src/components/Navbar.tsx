"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Search,
  Sun,
  Moon,
  PlusCircle,
  Bell,
  ShieldAlert,
  User,
  Settings,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
} from "lucide-react";
import { HorizonLogo } from "./HorizonLogo";
import { useTheme } from "./ThemeProvider";

const NAV_LINKS = [
  { href: "/mods", label: "Mods" },
  { href: "/plugins", label: "Plugins" },
  { href: "/modpacks", label: "Modpacks" },
  { href: "/resourcepacks", label: "Resource Packs" },
  { href: "/shaders", label: "Shaders" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/mods?q=${encodeURIComponent(q)}` : "/mods");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] dark:border-[#272B36] bg-[#FFFFFF]/90 dark:bg-[#14171D]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <HorizonLogo className="w-8 h-8 transition-transform group-hover:scale-105" />
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              Horizon <span className="text-[#F97316]">Hub</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#F97316]/15 text-[#F97316]"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1C2028]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Rust mods, WASM plugins..."
            className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#F97316]"
          />
        </form>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028] transition-colors"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4" />}
          </button>

          {session?.user ? (
            <>
              <Link
                href="/dashboard/new"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F97316] hover:bg-[#FB923C] active:bg-[#EA580C] text-white text-sm font-semibold transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create</span>
              </Link>

              <Link
                href="/settings?tab=notifications"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
              </Link>

              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] hover:border-[#F97316]/60 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-[#F97316]/20 text-[#F97316] flex items-center justify-center text-xs font-bold uppercase">
                    {session.user.username?.[0] || "U"}
                  </div>
                  <span className="hidden sm:inline text-sm font-medium text-slate-800 dark:text-slate-200">
                    {session.user.username}
                  </span>
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-2 w-52 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#1C2028] shadow-xl py-1.5 z-50"
                  >
                    <Link
                      href={`/user/${session.user.username}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#272B36]"
                    >
                      <User className="w-4 h-4" /> Public Profile
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#272B36]"
                    >
                      <LayoutDashboard className="w-4 h-4" /> Creator Dashboard
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#272B36]"
                    >
                      <Settings className="w-4 h-4" /> Settings & API Keys
                    </Link>
                    {(session.user.role === "ADMIN" || session.user.role === "MODERATOR") && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#F59E0B] hover:bg-slate-100 dark:hover:bg-[#272B36]"
                      >
                        <ShieldAlert className="w-4 h-4" /> Moderation Panel
                      </Link>
                    )}
                    <div className="my-1 border-t border-[#E5E7EB] dark:border-[#272B36]" />
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#EF4444] hover:bg-slate-100 dark:hover:bg-[#272B36]"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 rounded-lg bg-[#F97316] hover:bg-[#FB923C] active:bg-[#EA580C] text-white text-sm font-semibold transition-colors"
              >
                Sign up
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] dark:border-[#272B36] px-4 py-3 space-y-2 bg-white dark:bg-[#14171D]">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
