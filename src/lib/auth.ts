// Demo authentication.
//
// Sessions are signed cookies (HMAC SHA-256) so the demo needs no auth
// service. Passwords are checked against the seeded demo accounts only.
// This is honest demo auth, not production auth. The roadmap swaps it for
// hashed passwords, email invites and password reset.

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { User } from "./domain";
import { findUserByEmail, findUserById } from "./store";

const COOKIE = "milestone_session";

function secret(): string {
  return process.env.SESSION_SECRET ?? "milestone-demo-secret-change-me";
}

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
    return typeof data.userId === "string" ? data.userId : null;
  } catch {
    return null;
  }
}

export function checkDemoLogin(
  email: string,
  password: string,
): User | null {
  const user = findUserByEmail(email);
  if (!user || user.demoPassword !== password) return null;
  return user;
}

export async function setSessionCookie(userId: string): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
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
  return findUserById(userId) ?? null;
}
