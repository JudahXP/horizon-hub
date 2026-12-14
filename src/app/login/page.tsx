"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { HorizonLogo } from "@/components/HorizonLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-8 space-y-6">
        <div className="text-center space-y-2">
          <HorizonLogo className="w-10 h-10 mx-auto" />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Sign in to Horizon Hub
          </h1>
          <p className="text-xs text-slate-500">
            Demo: <code className="font-mono">ferris@horizonhub.dev</code> /{" "}
            <code className="font-mono">horizon-demo-pass</code>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
          />
          {error && <p className="text-xs text-[#EF4444] font-medium">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-white font-bold text-sm"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E5E7EB] dark:border-[#272B36]">
          <button
            onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
            className="py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] text-xs font-semibold hover:border-[#F97316]"
          >
            GitHub
          </button>
          <button
            onClick={() => signIn("discord", { callbackUrl: "/dashboard" })}
            className="py-2 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] text-xs font-semibold hover:border-[#F97316]"
          >
            Discord
          </button>
        </div>

        <p className="text-center text-xs text-slate-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[#F97316] font-semibold hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
