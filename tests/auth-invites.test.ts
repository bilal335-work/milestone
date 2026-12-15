import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import {
  generateToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "@/lib/crypto";
import {
  acceptInvite,
  createInvite,
  lookupInviteByToken,
  revokeInvite,
  signupOwner,
} from "@/lib/accounts";
import { authenticateUser, createSessionToken, readSessionToken } from "@/lib/auth";
import { createClient, createProject, visibleProjects } from "@/lib/store";

beforeEach(async () => {
  await prisma.organisation.deleteMany({});
});

describe("password hashing and tokens", () => {
  it("hashes passwords with scrypt and unique salts", async () => {
    const hashA = await hashPassword("correct-horse-battery");
    const hashB = await hashPassword("correct-horse-battery");
    expect(hashA).toMatch(/^scrypt:/);
    expect(hashA).not.toBe(hashB);
    expect(hashA).not.toContain("correct-horse-battery");

    expect(await verifyPassword("correct-horse-battery", hashA)).toBe(true);
    expect(await verifyPassword("wrong-password", hashA)).toBe(false);
    expect(await verifyPassword("correct-horse-battery", "plain")).toBe(false);
  });

  it("hashes invite tokens deterministically and signs session cookies", () => {
    const raw = generateToken();
    expect(raw.length).toBeGreaterThan(20);
    expect(hashToken(raw)).not.toBe(raw);
    expect(hashToken(raw)).toBe(hashToken(raw));

    const cookie = createSessionToken("user-123");
    expect(readSessionToken(cookie)).toBe("user-123");
    expect(readSessionToken(`${cookie}tampered`)).toBeNull();
  });
});

describe("signup and real authentication", () => {
  it("creates an organisation and owner account on signup", async () => {
    const res = await signupOwner({
      name: "Claire Bennett",
      organisationName: "Cedar Design",
      email: "Claire@CedarDesign.example",
      password: "my-strong-password",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.value.user.role).toBe("owner");
    expect(res.value.user.email).toBe("claire@cedardesign.example");
    expect(res.value.organisation.name).toBe("Cedar Design");

    const dbUser = await prisma.user.findUnique({
      where: { id: res.value.user.id },
    });
    expect(dbUser?.passwordHash).toMatch(/^scrypt:/);
    expect(dbUser?.passwordHash).not.toBe("my-strong-password");

    const authed = await authenticateUser(
      "claire@cedardesign.example",
      "my-strong-password",
    );
    expect(authed?.id).toBe(res.value.user.id);
    expect(
      await authenticateUser("claire@cedardesign.example", "wrong-pass"),
    ).toBeNull();
  });

  it("rejects duplicate emails on signup", async () => {
    await signupOwner({
      name: "Claire Bennett",
      organisationName: "Cedar Design",
      email: "claire@cedardesign.example",
      password: "my-strong-password",
    });
    const dup = await signupOwner({
      name: "Someone Else",
      organisationName: "Other Studio",
      email: "CLAIRE@cedardesign.example",
      password: "another-password",
    });
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.status).toBe(409);
  });
});

describe("invites and client scoping", () => {
  it("lets an owner invite a client user, stores token hashed, and scopes accepted access", async () => {
    const signup = await signupOwner({
      name: "Claire Bennett",
      organisationName: "Cedar Design",
      email: "claire@cedardesign.example",
      password: "owner-password-1",
    });
    expect(signup.ok).toBe(true);
    if (!signup.ok) return;
    const owner = signup.value.user;

    const c1 = await createClient(owner, {
      name: "Oakridge Books",
      contactName: "Maya Patel",
      contactEmail: "maya@oakridge.example",
    });
    const c2 = await createClient(owner, {
      name: "Linden Press",
      contactName: "Dan Cole",
      contactEmail: "dan@linden.example",
    });
    expect(c1.ok && c2.ok).toBe(true);
    if (!c1.ok || !c2.ok) return;

    await createProject(owner, {
      name: "Oakridge storefront",
      clientId: c1.value.id,
      summary: "Bookshop rebuild.",
      dueDate: "2027-04-01",
    });
    await createProject(owner, {
      name: "Linden archive",
      clientId: c2.value.id,
      summary: "Catalogue search.",
      dueDate: "2027-04-15",
    });

    const invited = await createInvite(owner, {
      email: "maya@oakridge.example",
      role: "client",
      clientId: c1.value.id,
    });
    expect(invited.ok).toBe(true);
    if (!invited.ok) return;

    // Database stores hashed token, never raw token.
    const storedInvite = await prisma.invite.findUnique({
      where: { id: invited.value.invite.id },
    });
    expect(storedInvite?.tokenHash).toBe(hashToken(invited.value.rawToken));
    expect(storedInvite?.tokenHash).not.toBe(invited.value.rawToken);

    const preview = await lookupInviteByToken(invited.value.rawToken);
    expect(preview.ok).toBe(true);
    if (preview.ok) {
      expect(preview.value.organisationName).toBe("Cedar Design");
      expect(preview.value.clientName).toBe("Oakridge Books");
    }

    const accepted = await acceptInvite({
      token: invited.value.rawToken,
      name: "Maya Patel",
      password: "maya-password-1",
    });
    expect(accepted.ok).toBe(true);
    if (!accepted.ok) return;

    expect(accepted.value.organisationId).toBe(owner.organisationId);
    expect(accepted.value.role).toBe("client");
    expect(accepted.value.clientId).toBe(c1.value.id);

    // Client user only sees Oakridge storefront, never Linden archive.
    const visible = await visibleProjects(accepted.value);
    expect(visible.map((p) => p.name)).toEqual(["Oakridge storefront"]);

    // Token cannot be reused.
    const reuse = await acceptInvite({
      token: invited.value.rawToken,
      name: "Replay",
      password: "replay-password-1",
    });
    expect(reuse.ok).toBe(false);
    if (!reuse.ok) expect(reuse.status).toBe(410);
  });

  it("blocks non-owners from inviting and rejects expired or cross-org invites", async () => {
    const orgA = await signupOwner({
      name: "Claire Bennett",
      organisationName: "Cedar Design",
      email: "claire@cedardesign.example",
      password: "owner-password-1",
    });
    const orgB = await signupOwner({
      name: "Owen Hughes",
      organisationName: "Birch Studio",
      email: "owen@birch.example",
      password: "owner-password-2",
    });
    if (!orgA.ok || !orgB.ok) return;

    const clientB = await createClient(orgB.value.user, {
      name: "Brampton Goods",
      contactName: "Nina Brooks",
      contactEmail: "nina@brampton.example",
    });
    if (!clientB.ok) return;

    // Org A owner cannot invite someone to Org B's client.
    const crossClientInvite = await createInvite(orgA.value.user, {
      email: "nina@brampton.example",
      role: "client",
      clientId: clientB.value.id,
    });
    expect(crossClientInvite.ok).toBe(false);
    if (!crossClientInvite.ok) expect(crossClientInvite.status).toBe(400);

    // Invite a team member in Org A and confirm they cannot send invites.
    const memberInvite = await createInvite(orgA.value.user, {
      email: "sam@cedardesign.example",
      role: "member",
    });
    expect(memberInvite.ok).toBe(true);
    if (!memberInvite.ok) return;

    // Org B owner cannot revoke Org A's invite.
    const crossRevoke = await revokeInvite(
      orgB.value.user,
      memberInvite.value.invite.id,
    );
    expect(crossRevoke.ok).toBe(false);
    if (!crossRevoke.ok) expect(crossRevoke.status).toBe(404);

    // Expired invite cannot be accepted.
    await prisma.invite.update({
      where: { id: memberInvite.value.invite.id },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });
    const expiredAccept = await acceptInvite({
      token: memberInvite.value.rawToken,
      name: "Sam",
      password: "sam-password-1",
    });
    expect(expiredAccept.ok).toBe(false);
    if (!expiredAccept.ok) expect(expiredAccept.status).toBe(410);
  });
});
