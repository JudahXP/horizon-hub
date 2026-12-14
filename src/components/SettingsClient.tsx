"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, Key, Bell, Shield, Copy, Check, Trash2, Plus } from "lucide-react";
import { PAT_SCOPES, timeAgo } from "@/lib/constants";

interface SettingsProps {
  user: {
    id: string;
    username: string;
    email: string;
    name: string | null;
    bio: string | null;
    githubUrl: string | null;
    discordHandle: string | null;
    websiteUrl: string | null;
    accounts: { provider: string }[];
  };
  initialTokens: {
    id: string;
    name: string;
    prefix: string;
    scopes: string[];
    lastUsedAt: string | null;
    createdAt: string;
  }[];
  initialNotifications: {
    id: string;
    type: string;
    title: string;
    message: string;
    link: string | null;
    read: boolean;
    createdAt: string;
  }[];
  defaultTab?: string;
}

export function SettingsClient({
  user,
  initialTokens,
  initialNotifications,
  defaultTab = "profile",
}: SettingsProps) {
  const [tab, setTab] = useState(defaultTab);
  const [name, setName] = useState(user.name || "");
  const [bio, setBio] = useState(user.bio || "");
  const [githubUrl, setGithubUrl] = useState(user.githubUrl || "");
  const [discordHandle, setDiscordHandle] = useState(user.discordHandle || "");
  const [websiteUrl, setWebsiteUrl] = useState(user.websiteUrl || "");
  const [profileMsg, setProfileMsg] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  const [tokens, setTokens] = useState(initialTokens);
  const [tokenName, setTokenName] = useState("");
  const [tokenScopes, setTokenScopes] = useState<string[]>(["read:projects", "write:versions"]);
  const [newRawToken, setNewRawToken] = useState("");
  const [copiedToken, setCopiedToken] = useState(false);

  const [notifications, setNotifications] = useState(initialNotifications);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg("");
    const res = await fetch("/api/user/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, bio, githubUrl, discordHandle, websiteUrl }),
    });
    if (res.ok) setProfileMsg("Profile updated.");
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    const res = await fetch("/api/user/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    setPwMsg(res.ok ? "Password updated!" : data.error || "Failed to update password");
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
    }
  };

  const toggleScope = (scope: string) => {
    setTokenScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const createToken = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/user/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: tokenName, scopes: tokenScopes, expiresInDays: 90 }),
    });
    const data = await res.json();
    if (res.ok) {
      setTokens((prev) => [data.token, ...prev]);
      setNewRawToken(data.rawSecret);
      setTokenName("");
    }
  };

  const revokeToken = async (id: string) => {
    const res = await fetch(`/api/user/tokens?id=${id}`, { method: "DELETE" });
    if (res.ok) setTokens((prev) => prev.filter((t) => t.id !== id));
  };

  const markAllRead = async () => {
    await fetch("/api/user/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[#E5E7EB] dark:border-[#272B36] pb-3">
        {[
          { id: "profile", label: "Profile", Icon: User },
          { id: "security", label: "Security & OAuth", Icon: Shield },
          { id: "tokens", label: "API / Access Tokens", Icon: Key },
          {
            id: "notifications",
            label: `Notifications (${notifications.filter((n) => !n.read).length})`,
            Icon: Bell,
          },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
              tab === id
                ? "bg-[#F97316] text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1C2028]"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <form
          onSubmit={saveProfile}
          className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">Public Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display Name"
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            <input
              value={discordHandle}
              onChange={(e) => setDiscordHandle(e.target.value)}
              placeholder="Discord Handle"
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            <input
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="GitHub URL"
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            <input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="Website URL"
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
          </div>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Creator bio..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
          />
          {profileMsg && <p className="text-xs text-emerald-400">{profileMsg}</p>}
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#F97316] text-white text-sm font-bold">
            Save Profile
          </button>
        </form>
      )}

      {tab === "security" && (
        <div className="space-y-6">
          <form
            onSubmit={changePassword}
            className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-4"
          >
            <h2 className="text-lg font-bold">Change Password</h2>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password (min 8 chars)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#272B36] bg-[#FAFAFA] dark:bg-[#1C2028] text-sm"
            />
            {pwMsg && <p className="text-xs text-[#F59E0B]">{pwMsg}</p>}
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#F97316] text-white text-sm font-bold">
              Update Password
            </button>
          </form>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-3">
            <h2 className="text-lg font-bold">Linked OAuth Accounts</h2>
            {user.accounts.length === 0 ? (
              <p className="text-xs text-slate-500">No external OAuth providers linked yet.</p>
            ) : (
              user.accounts.map((a) => (
                <div key={a.provider} className="px-3 py-2 rounded-lg bg-[#1C2028] text-xs font-mono uppercase">
                  {a.provider} — Connected
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "tokens" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold">Personal Access Tokens (PATs)</h2>
            <p className="text-xs text-slate-500 mt-1">
              Use scoped tokens in GitHub Actions, Cargo scripts, or Cloud Client via{" "}
              <code className="font-mono text-[#F59E0B]">Authorization: Bearer hzh_...</code>
            </p>
          </div>

          <form onSubmit={createToken} className="space-y-4 p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#1C2028] border border-[#E5E7EB] dark:border-[#272B36]">
            <input
              required
              value={tokenName}
              onChange={(e) => setTokenName(e.target.value)}
              placeholder="Token name (e.g. GitHub Actions Release CI)"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#0D0F12] text-sm"
            />
            <div className="flex flex-wrap gap-2">
              {PAT_SCOPES.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => toggleScope(s.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono border ${
                    tokenScopes.includes(s.id)
                      ? "bg-[#F97316] text-white border-[#F97316]"
                      : "border-[#272B36] text-slate-400"
                  }`}
                >
                  {s.id}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F97316] text-white text-xs font-bold"
            >
              <Plus className="w-4 h-4" /> Generate Token
            </button>
          </form>

          {newRawToken && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
              <p className="text-xs font-semibold text-emerald-400">
                Copy your new token now — it won&apos;t be shown again:
              </p>
              <div className="flex items-center justify-between gap-2 bg-[#0D0F12] p-2.5 rounded-lg font-mono text-xs text-white">
                <span className="truncate">{newRawToken}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(newRawToken);
                    setCopiedToken(true);
                    setTimeout(() => setCopiedToken(false), 1800);
                  }}
                  className="text-[#F97316] shrink-0"
                >
                  {copiedToken ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#272B36]">
            {tokens.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs font-mono text-slate-500">
                    {t.prefix}... · {t.scopes.join(", ")}
                  </p>
                </div>
                <button
                  onClick={() => revokeToken(t.id)}
                  className="text-xs text-[#EF4444] hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Revoke
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#272B36] bg-white dark:bg-[#14171D] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Notifications Inbox</h2>
            <button onClick={markAllRead} className="text-xs text-[#F97316] hover:underline">
              Mark all as read
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No notifications yet.</p>
          ) : (
            <div className="divide-y divide-[#E5E7EB] dark:divide-[#272B36]">
              {notifications.map((n) => (
                <div key={n.id} className={`py-3 ${n.read ? "opacity-60" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">{n.title}</p>
                    <span className="text-xs text-slate-500">{timeAgo(n.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                  {n.link && (
                    <Link href={n.link} className="text-xs text-[#F97316] hover:underline mt-1 inline-block">
                      View &rarr;
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
