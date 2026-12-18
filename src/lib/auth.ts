// Signed httpOnly session cookies and password verification against the database.

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { verifyPassword } from "./crypto";
import { User } from "./domain";
import { findUserAuthByEmail, findUserById } from "./store";

const COOKIE = "milestone_session";

let ephemeralSecret: string | null = null;

function secret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production") {
    // Never sign production sessions with a known fallback. An ephemeral
    // secret keeps the app up but sessions reset on restart until a real
    // SESSION_SECRET is set in the host environment.
    ephemeralSecret ??= randomBytes(32).toString("hex");
    return ephemeralSecret;
  }
  return "milestone-dev-secret-change-me";
}

const SESSION_MAX_AGE_MS = 60 * 60 * 24 * 7 * 1000;

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ userId, issuedAt: Date.now() }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof data.userId !== "string") return null;
    if (
      typeof data.issuedAt !== "number" ||
      Date.now() - data.issuedAt > SESSION_MAX_AGE_MS ||
      data.issuedAt > Date.now() + 60_000
    ) {
      return null;
    }
    return data.userId;
  } catch {
    return null;
  }
}

export async function authenticateUser(
  email: string,
  password: string,
): Promise<User | null> {
  const record = await findUserAuthByEmail(email);
  if (!record) return null;
  const ok = await verifyPassword(password, record.passwordHash);
  return ok ? record.user : null;
}

export async function setSessionCookie(userId: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" ||
      (process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") ?? false),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const userId = readSessionToken(jar.get(COOKIE)?.value);
  if (!userId) return null;
  return findUserById(userId);
}
