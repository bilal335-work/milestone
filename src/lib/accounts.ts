import { prisma } from "./db";
import { generateToken, hashPassword, hashToken } from "./crypto";
import {
  InviteRole,
  InviteStatus,
  Organisation,
  User,
  canAcceptInvite,
  canInviteUsers,
  inviteStatus,
  isTeam,
  isValidInviteTarget,
} from "./domain";
import { Result, toDomainOrg, toDomainUser } from "./store";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function validTimezone(value?: string): string {
  if (!value) return "UTC";
  try {
    Intl.DateTimeFormat("en-GB", { timeZone: value });
    return value;
  } catch {
    return "UTC";
  }
}

export interface InviteSummary {
  id: string;
  email: string;
  role: InviteRole;
  clientId?: string;
  clientName?: string;
  status: InviteStatus;
  expiresAt: string;
  acceptedAt?: string;
  createdAt: string;
}

export interface InvitePreview {
  id: string;
  email: string;
  role: InviteRole;
  organisationName: string;
  clientName?: string;
  expiresAt: string;
}

export async function signupOwner(input: {
  name: string;
  organisationName: string;
  email: string;
  password: string;
  timezone?: string;
}): Promise<Result<{ user: User; organisation: Organisation }>> {
  const email = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return {
      ok: false,
      status: 409,
      error: "An account with that email already exists.",
    };
  }

  const passwordHash = await hashPassword(input.password);
  const created = await prisma.$transaction(async (tx) => {
    const org = await tx.organisation.create({
      data: {
        name: input.organisationName.trim(),
        plan: "free",
      },
    });
    const user = await tx.user.create({
      data: {
        organisationId: org.id,
        name: input.name.trim(),
        email,
        passwordHash,
        role: "owner",
        timezone: validTimezone(input.timezone),
      },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: org.id,
        actorName: user.name,
        action: "organisation.created",
        detail: `${org.name} created`,
      },
    });
    return { user, org };
  });

  return {
    ok: true,
    value: {
      user: toDomainUser(created.user),
      organisation: toDomainOrg(created.org),
    },
  };
}

export async function listTeamMembers(user: User): Promise<Result<User[]>> {
  if (!isTeam(user)) {
    return {
      ok: false,
      status: 403,
      error: "Client accounts can't view workspace members.",
    };
  }
  const rows = await prisma.user.findMany({
    where: { organisationId: user.organisationId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      organisationId: true,
      name: true,
      email: true,
      role: true,
      clientId: true,
    },
  });
  return { ok: true, value: rows.map(toDomainUser) };
}

export async function listInvites(
  user: User,
): Promise<Result<InviteSummary[]>> {
  if (!canInviteUsers(user)) {
    return {
      ok: false,
      status: 403,
      error: "Only the workspace owner can manage invites.",
    };
  }
  const rows = await prisma.invite.findMany({
    where: { organisationId: user.organisationId },
    include: { client: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  const now = new Date();
  return {
    ok: true,
    value: rows.map((row) => ({
      id: row.id,
      email: row.email,
      role: row.role as InviteRole,
      clientId: row.clientId ?? undefined,
      clientName: row.client?.name,
      status: inviteStatus(row, now),
      expiresAt: row.expiresAt.toISOString(),
      acceptedAt: row.acceptedAt?.toISOString(),
      createdAt: row.createdAt.toISOString(),
    })),
  };
}

export async function createInvite(
  user: User,
  input: { email: string; role: InviteRole; clientId?: string },
): Promise<Result<{ invite: InviteSummary; rawToken: string }>> {
  if (!canInviteUsers(user)) {
    return {
      ok: false,
      status: 403,
      error: "Only the workspace owner can send invites.",
    };
  }

  const email = input.email.trim().toLowerCase();
  const normalizedClientId =
    input.role === "client" ? input.clientId?.trim() || undefined : undefined;

  if (!isValidInviteTarget(input.role, normalizedClientId)) {
    return {
      ok: false,
      status: 400,
      error:
        input.role === "client"
          ? "Pick a client for this client invite."
          : "Team member invites cannot be tied to a single client.",
    };
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return {
      ok: false,
      status: 409,
      error: "Someone with that email already has an account.",
    };
  }

  let clientName: string | undefined;
  if (normalizedClientId) {
    const client = await prisma.client.findFirst({
      where: {
        id: normalizedClientId,
        organisationId: user.organisationId,
      },
    });
    if (!client) {
      return {
        ok: false,
        status: 400,
        error: "Pick a client that belongs to your workspace.",
      };
    }
    clientName = client.name;
  }

  const rawToken = generateToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + INVITE_TTL_MS);

  const created = await prisma.$transaction(async (tx) => {
    // Replace any unaccepted invite for the same email in this workspace.
    await tx.invite.deleteMany({
      where: {
        organisationId: user.organisationId,
        email,
        acceptedAt: null,
      },
    });

    const invite = await tx.invite.create({
      data: {
        organisationId: user.organisationId,
        email,
        role: input.role,
        clientId: normalizedClientId ?? null,
        tokenHash,
        expiresAt,
        invitedById: user.id,
      },
    });

    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: normalizedClientId ?? null,
        actorName: user.name,
        action: "invite.created",
        detail: `Invited ${email} as ${input.role}`,
      },
    });

    return invite;
  });

  return {
    ok: true,
    value: {
      rawToken,
      invite: {
        id: created.id,
        email: created.email,
        role: created.role as InviteRole,
        clientId: created.clientId ?? undefined,
        clientName,
        status: "pending",
        expiresAt: created.expiresAt.toISOString(),
        createdAt: created.createdAt.toISOString(),
      },
    },
  };
}

export async function revokeInvite(
  user: User,
  inviteId: string,
): Promise<Result<void>> {
  if (!canInviteUsers(user)) {
    return {
      ok: false,
      status: 403,
      error: "Only the workspace owner can revoke invites.",
    };
  }
  const existing = await prisma.invite.findFirst({
    where: { id: inviteId, organisationId: user.organisationId },
  });
  if (!existing) {
    return { ok: false, status: 404, error: "That invite doesn't exist." };
  }
  if (existing.acceptedAt) {
    return {
      ok: false,
      status: 400,
      error: "Accepted invites can't be revoked.",
    };
  }
  await prisma.invite.delete({ where: { id: existing.id } });
  return { ok: true, value: undefined };
}

export async function lookupInviteByToken(
  rawToken: string,
): Promise<Result<InvitePreview>> {
  const token = rawToken.trim();
  if (!token) {
    return { ok: false, status: 404, error: "This invite link isn't valid." };
  }
  const tokenHash = hashToken(token);
  const row = await prisma.invite.findUnique({
    where: { tokenHash },
    include: {
      organisation: { select: { name: true } },
      client: { select: { name: true } },
    },
  });
  if (!row) {
    return { ok: false, status: 404, error: "This invite link isn't valid." };
  }
  const check = canAcceptInvite(row);
  if (!check.ok) {
    return { ok: false, status: 410, error: check.reason };
  }
  return {
    ok: true,
    value: {
      id: row.id,
      email: row.email,
      role: row.role as InviteRole,
      organisationName: row.organisation.name,
      clientName: row.client?.name,
      expiresAt: row.expiresAt.toISOString(),
    },
  };
}

export async function acceptInvite(input: {
  token: string;
  name: string;
  password: string;
}): Promise<Result<User>> {
  const token = input.token.trim();
  if (!token) {
    return { ok: false, status: 400, error: "Missing invite token." };
  }

  const tokenHash = hashToken(token);
  const invite = await prisma.invite.findUnique({ where: { tokenHash } });
  if (!invite) {
    return { ok: false, status: 404, error: "This invite link isn't valid." };
  }

  const check = canAcceptInvite(invite);
  if (!check.ok) {
    return { ok: false, status: 410, error: check.reason };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: invite.email },
  });
  if (existingUser) {
    return {
      ok: false,
      status: 409,
      error: "An account with that email already exists.",
    };
  }

  const passwordHash = await hashPassword(input.password);

  try {
    const newUser = await prisma.$transaction(async (tx) => {
      // Guard against two concurrent accept calls using the same token.
      const claimed = await tx.invite.updateMany({
        where: { id: invite.id, acceptedAt: null },
        data: { acceptedAt: new Date() },
      });
      if (claimed.count === 0) {
        throw new Error("INVITE_ALREADY_USED");
      }

      const created = await tx.user.create({
        data: {
          organisationId: invite.organisationId,
          name: input.name.trim(),
          email: invite.email,
          passwordHash,
          role: invite.role,
          clientId: invite.role === "client" ? invite.clientId : null,
        },
      });

      await tx.auditEntry.create({
        data: {
          organisationId: invite.organisationId,
          clientId: invite.clientId ?? null,
          actorName: created.name,
          action: "invite.accepted",
          detail: `${created.name} joined as ${invite.role}`,
        },
      });

      return created;
    });

    return { ok: true, value: toDomainUser(newUser) };
  } catch (err) {
    if (err instanceof Error && err.message === "INVITE_ALREADY_USED") {
      return {
        ok: false,
        status: 410,
        error: "This invite has already been used. Try signing in instead.",
      };
    }
    throw err;
  }
}
