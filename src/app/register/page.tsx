"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { HorizonLogo } from "@/components/HorizonLogo";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Registration failed");
      setLoading(false);
      return;
    }
    await signIn("credentials", { email, password, redirect: false });
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-8 space-y-6">
        <div className="text-center space-y-2">
          <HorizonLogo className="w-10 h-10 mx-auto" />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Create Horizon Hub Account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username (letters, numbers, _)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm font-mono"
          />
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
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 8 characters)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
          />
          {error && <p className="text-xs text-[#EF4444] font-medium">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#F97316] hover:bg-[#FB923C] text-white font-bold text-sm"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="text-[#F97316] font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
