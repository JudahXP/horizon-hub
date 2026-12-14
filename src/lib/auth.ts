import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Discord from "next-auth/providers/discord";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "./prisma";
import { UserRole } from "@prisma/client";

const providers = [
  Credentials({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null;
      const email = String(credentials.email).trim().toLowerCase();
      const password = String(credentials.password);

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !user.passwordHash || user.banned) return null;

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) return null;

      return {
        id: user.id,
        email: user.email,
        name: user.name ?? user.username,
        image: user.image,
        username: user.username,
        role: user.role,
      };
    },
  }),
  ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
    ? [
        GitHub({
          clientId: process.env.AUTH_GITHUB_ID,
          clientSecret: process.env.AUTH_GITHUB_SECRET,
        }),
      ]
    : []),
  ...(process.env.AUTH_DISCORD_ID && process.env.AUTH_DISCORD_SECRET
    ? [
        Discord({
          clientId: process.env.AUTH_DISCORD_ID,
          clientSecret: process.env.AUTH_DISCORD_SECRET,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers,
  callbacks: {
    async signIn({ user }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { id: true, username: true, banned: true },
        });
        if (dbUser?.banned) return false;
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.username = (user as { username?: string }).username;
        token.role = (user as { role?: UserRole }).role ?? UserRole.USER;
      }
      if (!token.username && token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { id: true, username: true, role: true },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.username = dbUser.username;
          token.role = dbUser.role;
        }
      }
      if (trigger === "update" && session?.username) {
        token.username = session.username;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? token.sub ?? "");
        session.user.username = String(token.username ?? "");
        session.user.role = (token.role as UserRole) ?? UserRole.USER;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (user.id && !(user as { username?: string }).username) {
        const base = (user.email?.split("@")[0] || "creator")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "_");
        const suffix = crypto.randomBytes(2).toString("hex");
        await prisma.user.update({
          where: { id: user.id },
          data: { username: `${base}_${suffix}` },
        });
      }
    },
  },
});

export interface AuthenticatedActor {
  id: string;
  username: string;
  role: UserRole;
  scopes: string[];
  viaPat: boolean;
}

export async function authenticateRequest(
  req?: Request,
  requiredScope?: string
): Promise<AuthenticatedActor | null> {
  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const rawToken = authHeader.slice(7).trim();
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const pat = await prisma.personalAccessToken.findUnique({
        where: { tokenHash },
        include: { user: true },
      });
      if (!pat || pat.user.banned) return null;
      if (pat.expiresAt && pat.expiresAt < new Date()) return null;
      if (requiredScope && !pat.scopes.includes(requiredScope)) return null;

      await prisma.personalAccessToken.update({
        where: { id: pat.id },
        data: { lastUsedAt: new Date() },
      });

      return {
        id: pat.user.id,
        username: pat.user.username,
        role: pat.user.role,
        scopes: pat.scopes,
        viaPat: true,
      };
    }
  }

  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    username: session.user.username,
    role: session.user.role,
    scopes: ["read:projects", "write:versions", "manage:profile"],
    viaPat: false,
  };
}
