import { prisma } from "./db";
import {
  AuditEntry,
  Client,
  Comment,
  Deliverable,
  DeliverableStatus,
  FileVersion,
  Invoice,
  InvoiceStatus,
  Milestone,
  Organisation,
  PlanId,
  Project,
  Role,
  TaskPriority,
  TaskStatus,
  User,
  UserSettings,
  WorkspaceTask,
  canManageClients,
  canDownload,
  canManageProjects,
  canViewInvoice,
  canViewProject,
  checkClientLimit,
  checkProjectLimit,
  isTeam,
  isValidTransition,
} from "./domain";

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; status: number; error: string };

export function toDomainUser(row: {
  id: string;
  organisationId: string;
  name: string;
  email: string;
  role: string;
  clientId: string | null;
}): User {
  return {
    id: row.id,
    organisationId: row.organisationId,
    name: row.name,
    email: row.email,
    role: row.role as Role,
    clientId: row.clientId ?? undefined,
  };
}

export function toDomainOrg(row: {
  id: string;
  name: string;
  plan: string;
}): Organisation {
  return {
    id: row.id,
    name: row.name,
    plan: row.plan as PlanId,
  };
}

function toDomainClient(row: {
  id: string;
  organisationId: string;
  name: string;
  contactName: string;
  contactEmail: string;
}): Client {
  return {
    id: row.id,
    organisationId: row.organisationId,
    name: row.name,
    contactName: row.contactName,
    contactEmail: row.contactEmail,
  };
}

function toDomainProject(row: {
  id: string;
  organisationId: string;
  clientId: string;
  name: string;
  summary: string;
  dueDate: string;
  createdAt: Date;
}): Project {
  return {
    id: row.id,
    organisationId: row.organisationId,
    clientId: row.clientId,
    name: row.name,
    summary: row.summary,
    dueDate: row.dueDate,
    createdAt: row.createdAt.toISOString(),
  };
}

function toDomainMilestone(row: {
  id: string;
  organisationId: string;
  projectId: string;
  title: string;
  dueDate: string;
  done: boolean;
}): Milestone {
  return {
    id: row.id,
    organisationId: row.organisationId,
    projectId: row.projectId,
    title: row.title,
    dueDate: row.dueDate,
    done: row.done,
  };
}

function toDomainFileVersion(row: {
  id: string;
  fileName: string;
  sizeKb: number;
  version: number;
  uploadedBy: string;
  uploadedAt: Date;
}): FileVersion {
  return {
    id: row.id,
    fileName: row.fileName,
    sizeKb: row.sizeKb,
    version: row.version,
    uploadedBy: row.uploadedBy,
    uploadedAt: row.uploadedAt.toISOString(),
  };
}

function toDomainDeliverable(row: {
  id: string;
  organisationId: string;
  projectId: string;
  milestoneId: string | null;
  title: string;
  description: string;
  status: string;
  isFinal: boolean;
  invoiceId: string | null;
  updatedAt: Date;
  files: {
    id: string;
    fileName: string;
    sizeKb: number;
    version: number;
    uploadedBy: string;
    uploadedAt: Date;
  }[];
}): Deliverable {
  return {
    id: row.id,
    organisationId: row.organisationId,
    projectId: row.projectId,
    milestoneId: row.milestoneId ?? undefined,
    title: row.title,
    description: row.description,
    status: row.status as DeliverableStatus,
    isFinal: row.isFinal,
    invoiceId: row.invoiceId ?? undefined,
    files: row.files.map(toDomainFileVersion),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toDomainInvoice(row: {
  id: string;
  organisationId: string;
  clientId: string;
  projectId: string;
  number: string;
  description: string;
  amountCents: number;
  currency: string;
  status: string;
  dueDate: string;
  paidAt: Date | null;
}): Invoice {
  return {
    id: row.id,
    organisationId: row.organisationId,
    clientId: row.clientId,
    projectId: row.projectId,
    number: row.number,
    description: row.description,
    amountCents: row.amountCents,
    currency: row.currency,
    status: row.status as InvoiceStatus,
    dueDate: row.dueDate,
    paidAt: row.paidAt?.toISOString(),
  };
}

function toDomainComment(row: {
  id: string;
  organisationId: string;
  projectId: string;
  deliverableId: string | null;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: Date;
}): Comment {
  return {
    id: row.id,
    organisationId: row.organisationId,
    projectId: row.projectId,
    deliverableId: row.deliverableId ?? undefined,
    authorId: row.authorId,
    authorName: row.authorName,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  };
}

function toDomainAudit(row: {
  id: string;
  organisationId: string;
  clientId: string | null;
  actorName: string;
  action: string;
  detail: string;
  createdAt: Date;
}): AuditEntry {
  return {
    id: row.id,
    organisationId: row.organisationId,
    clientId: row.clientId ?? undefined,
    actorName: row.actorName,
    action: row.action,
    detail: row.detail,
    createdAt: row.createdAt.toISOString(),
  };
}

// Always scope queries to the user's organisation, and for client users
// scope down to their clientId so an undefined clientId never widens access.
function clientScopedWhere(user: User): {
  organisationId: string;
  clientId?: string;
} {
  if (isTeam(user)) {
    return { organisationId: user.organisationId };
  }
  return {
    organisationId: user.organisationId,
    clientId: user.clientId ?? "__none__",
  };
}

export async function findUserById(id: string): Promise<User | null> {
  const row = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      organisationId: true,
      name: true,
      email: true,
      role: true,
      clientId: true,
    },
  });
  return row ? toDomainUser(row) : null;
}

export async function findUserAuthByEmail(
  email: string,
): Promise<{ user: User; passwordHash: string } | null> {
  const normalized = email.trim().toLowerCase();
  const row = await prisma.user.findUnique({
    where: { email: normalized },
  });
  if (!row) return null;
  return { user: toDomainUser(row), passwordHash: row.passwordHash };
}

export async function getUserOrganisation(
  user: User,
): Promise<Organisation | null> {
  const row = await prisma.organisation.findUnique({
    where: { id: user.organisationId },
  });
  return row ? toDomainOrg(row) : null;
}

export async function visibleClients(user: User): Promise<Client[]> {
  if (!isTeam(user) && !user.clientId) return [];
  const rows = await prisma.client.findMany({
    where: isTeam(user)
      ? { organisationId: user.organisationId }
      : { organisationId: user.organisationId, id: user.clientId },
    orderBy: { name: "asc" },
  });
  return rows.map(toDomainClient);
}

export async function visibleProjects(user: User): Promise<Project[]> {
  if (!isTeam(user) && !user.clientId) return [];
  const rows = await prisma.project.findMany({
    where: clientScopedWhere(user),
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toDomainProject);
}

export async function visibleProject(
  user: User,
  id: string,
): Promise<Project | null> {
  if (!isTeam(user) && !user.clientId) return null;
  const row = await prisma.project.findFirst({
    where: { id, ...clientScopedWhere(user) },
  });
  if (!row) return null;
  const project = toDomainProject(row);
  return canViewProject(user, project) ? project : null;
}

export async function visibleMilestones(user: User): Promise<Milestone[]> {
  if (!isTeam(user) && !user.clientId) return [];
  const rows = await prisma.milestone.findMany({
    where: {
      organisationId: user.organisationId,
      project: clientScopedWhere(user),
    },
    orderBy: { dueDate: "asc" },
  });
  return rows.map(toDomainMilestone);
}

export async function visibleDeliverables(user: User): Promise<Deliverable[]> {
  if (!isTeam(user) && !user.clientId) return [];
  const rows = await prisma.deliverable.findMany({
    where: {
      organisationId: user.organisationId,
      project: clientScopedWhere(user),
    },
    include: { files: { orderBy: { version: "desc" } } },
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(toDomainDeliverable);
}

export async function visibleInvoices(user: User): Promise<Invoice[]> {
  if (!isTeam(user) && !user.clientId) return [];
  const rows = await prisma.invoice.findMany({
    where: clientScopedWhere(user),
    orderBy: { dueDate: "asc" },
  });
  return rows.map(toDomainInvoice);
}

export async function visibleComments(
  user: User,
  projectId: string,
): Promise<Comment[] | null> {
  const project = await visibleProject(user, projectId);
  if (!project) return null;
  const rows = await prisma.comment.findMany({
    where: { organisationId: user.organisationId, projectId: project.id },
    orderBy: { createdAt: "asc" },
  });
  return rows.map(toDomainComment);
}

export async function visibleActivity(
  user: User,
  limit = 30,
): Promise<AuditEntry[]> {
  if (!isTeam(user) && !user.clientId) return [];
  const rows = await prisma.auditEntry.findMany({
    where: isTeam(user)
      ? { organisationId: user.organisationId }
      : { organisationId: user.organisationId, clientId: user.clientId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toDomainAudit);
}

export async function getProjectDetail(user: User, projectId: string) {
  const project = await visibleProject(user, projectId);
  if (!project) return null;

  const [client, milestones, deliverables, comments, invoices] =
    await Promise.all([
      prisma.client.findFirst({
        where: { id: project.clientId, organisationId: user.organisationId },
      }),
      prisma.milestone.findMany({
        where: { projectId: project.id, organisationId: user.organisationId },
        orderBy: { dueDate: "asc" },
      }),
      prisma.deliverable.findMany({
        where: { projectId: project.id, organisationId: user.organisationId },
        include: { files: { orderBy: { version: "desc" } } },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.comment.findMany({
        where: { projectId: project.id, organisationId: user.organisationId },
        orderBy: { createdAt: "asc" },
      }),
      prisma.invoice.findMany({
        where: { projectId: project.id, ...clientScopedWhere(user) },
        orderBy: { dueDate: "asc" },
      }),
    ]);

  return {
    project,
    client: client ? toDomainClient(client) : undefined,
    milestones: milestones.map(toDomainMilestone),
    deliverables: deliverables.map(toDomainDeliverable),
    comments: comments.map(toDomainComment),
    invoices: invoices.map(toDomainInvoice),
  };
}

export async function getShellSummary(user: User) {
  const scope = clientScopedWhere(user);
  const [orgRow, approvalCount, openInvoiceCount] = await Promise.all([
    prisma.organisation.findUnique({ where: { id: user.organisationId } }),
    !isTeam(user) && !user.clientId
      ? Promise.resolve(0)
      : prisma.deliverable.count({
          where: {
            organisationId: user.organisationId,
            project: scope,
            status: { in: ["in_review", "changes_requested"] },
          },
        }),
    !isTeam(user) && !user.clientId
      ? Promise.resolve(0)
      : prisma.invoice.count({
          where: {
            ...scope,
            status: "open",
          },
        }),
  ]);

  return {
    organisation: orgRow
      ? toDomainOrg(orgRow)
      : { id: user.organisationId, name: "Workspace", plan: "free" as PlanId },
    approvalCount,
    openInvoiceCount,
  };
}

export async function getBillingSummary(user: User) {
  const [orgRow, projectCount, clientCount] = await Promise.all([
    prisma.organisation.findUnique({ where: { id: user.organisationId } }),
    prisma.project.count({ where: { organisationId: user.organisationId } }),
    prisma.client.count({ where: { organisationId: user.organisationId } }),
  ]);
  return {
    organisation: orgRow ? toDomainOrg(orgRow) : null,
    projectCount,
    clientCount,
  };
}

export async function createClient(
  user: User,
  input: { name: string; contactName: string; contactEmail: string },
): Promise<Result<Client>> {
  if (!canManageClients(user)) {
    return {
      ok: false,
      status: 403,
      error: "Client accounts can't add clients.",
    };
  }
  const org = await prisma.organisation.findUnique({
    where: { id: user.organisationId },
  });
  if (!org) {
    return { ok: false, status: 404, error: "Workspace not found." };
  }
  const clientCount = await prisma.client.count({
    where: { organisationId: user.organisationId },
  });
  const limit = checkClientLimit(org.plan as PlanId, clientCount);
  if (!limit.ok) {
    return { ok: false, status: 403, error: limit.reason };
  }

  const created = await prisma.$transaction(async (tx) => {
    const client = await tx.client.create({
      data: {
        organisationId: user.organisationId,
        name: input.name.trim(),
        contactName: input.contactName.trim(),
        contactEmail: input.contactEmail.trim().toLowerCase(),
      },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: client.id,
        actorName: user.name,
        action: "client.created",
        detail: `Added client ${client.name}`,
      },
    });
    return client;
  });

  return { ok: true, value: toDomainClient(created) };
}

export async function createProject(
  user: User,
  input: { name: string; clientId: string; summary: string; dueDate: string },
): Promise<Result<Project>> {
  if (!canManageProjects(user)) {
    return {
      ok: false,
      status: 403,
      error: "Client accounts can't create projects.",
    };
  }

  const client = await prisma.client.findFirst({
    where: { id: input.clientId, organisationId: user.organisationId },
  });
  if (!client) {
    return {
      ok: false,
      status: 400,
      error: "Pick a client that belongs to your workspace.",
    };
  }

  const [org, projectCount] = await Promise.all([
    prisma.organisation.findUnique({ where: { id: user.organisationId } }),
    prisma.project.count({ where: { organisationId: user.organisationId } }),
  ]);
  if (!org) {
    return { ok: false, status: 404, error: "Workspace not found." };
  }

  const limit = checkProjectLimit(org.plan as PlanId, projectCount);
  if (!limit.ok) {
    return { ok: false, status: 403, error: limit.reason };
  }

  const project = await prisma.$transaction(async (tx) => {
    const row = await tx.project.create({
      data: {
        organisationId: user.organisationId,
        clientId: client.id,
        name: input.name.trim(),
        summary: input.summary.trim(),
        dueDate: input.dueDate,
      },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: client.id,
        actorName: user.name,
        action: "project.created",
        detail: `Created project ${row.name}`,
      },
    });
    return row;
  });

  return { ok: true, value: toDomainProject(project) };
}

export async function transitionDeliverable(
  user: User,
  deliverableId: string,
  to: DeliverableStatus,
): Promise<Result<Deliverable>> {
  const row = await prisma.deliverable.findFirst({
    where: { id: deliverableId, organisationId: user.organisationId },
    include: {
      project: true,
      files: { orderBy: { version: "desc" } },
    },
  });
  if (!row) {
    return { ok: false, status: 404, error: "That deliverable doesn't exist." };
  }

  const project = toDomainProject(row.project);
  if (!canViewProject(user, project)) {
    // Return 404 so client users can't probe for other clients' work by guessing ids.
    return { ok: false, status: 404, error: "That deliverable doesn't exist." };
  }

  const deliverable = toDomainDeliverable(row);
  if (!isValidTransition(user, project, deliverable, to)) {
    return {
      ok: false,
      status: 403,
      error: `You can't move this from ${deliverable.status.replaceAll("_", " ")} to ${to.replaceAll("_", " ")}.`,
    };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const next = await tx.deliverable.update({
      where: { id: deliverable.id },
      data: { status: to, updatedAt: new Date() },
      include: { files: { orderBy: { version: "desc" } } },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: project.clientId,
        actorName: user.name,
        action: `deliverable.${to}`,
        detail: `${next.title} moved to ${to.replaceAll("_", " ")}`,
      },
    });
    return next;
  });

  return { ok: true, value: toDomainDeliverable(updated) };
}

export async function addComment(
  user: User,
  input: { projectId: string; deliverableId?: string; body: string },
): Promise<Result<Comment>> {
  const project = await visibleProject(user, input.projectId);
  if (!project) {
    return { ok: false, status: 404, error: "That project doesn't exist." };
  }

  if (input.deliverableId) {
    const deliverable = await prisma.deliverable.findFirst({
      where: {
        id: input.deliverableId,
        projectId: project.id,
        organisationId: user.organisationId,
      },
    });
    if (!deliverable) {
      return {
        ok: false,
        status: 400,
        error: "That deliverable isn't part of this project.",
      };
    }
  }

  const created = await prisma.$transaction(async (tx) => {
    const comment = await tx.comment.create({
      data: {
        organisationId: user.organisationId,
        projectId: project.id,
        deliverableId: input.deliverableId ?? null,
        authorId: user.id,
        authorName: user.name,
        body: input.body.trim(),
      },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: project.clientId,
        actorName: user.name,
        action: "comment.created",
        detail: `Commented on ${project.name}`,
      },
    });
    return comment;
  });

  return { ok: true, value: toDomainComment(created) };
}

// Demo payment. This does not touch Stripe or move real money. It exists so
// reviewers can see the payment gate unlock. The real flow will create a
// Stripe Checkout session and only mark invoices paid from a verified webhook.
export async function payInvoiceDemo(
  user: User,
  invoiceId: string,
): Promise<Result<Invoice>> {
  const row = await prisma.invoice.findFirst({
    where: { id: invoiceId, organisationId: user.organisationId },
  });
  if (!row) {
    return { ok: false, status: 404, error: "That invoice doesn't exist." };
  }
  const invoice = toDomainInvoice(row);
  if (!canViewInvoice(user, invoice)) {
    return { ok: false, status: 404, error: "That invoice doesn't exist." };
  }
  if (invoice.status === "paid") {
    return { ok: false, status: 400, error: "This invoice is already paid." };
  }
  if (invoice.status === "void") {
    return { ok: false, status: 400, error: "This invoice was voided and can't be paid." };
  }

  const paid = await prisma.$transaction(async (tx) => {
    const next = await tx.invoice.update({
      where: { id: invoice.id },
      data: { status: "paid", paidAt: new Date() },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: next.clientId,
        actorName: user.name,
        action: "invoice.paid",
        detail: `${next.number} paid in demo mode, linked final files unlocked`,
      },
    });
    return next;
  });

  return { ok: true, value: toDomainInvoice(paid) };
}

export async function upgradePlanDemo(
  user: User,
): Promise<Result<Organisation>> {
  if (user.role !== "owner") {
    return {
      ok: false,
      status: 403,
      error: "Only the workspace owner can change the plan.",
    };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const org = await tx.organisation.update({
      where: { id: user.organisationId },
      data: { plan: "pro" },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        actorName: user.name,
        action: "plan.upgraded",
        detail: "Workspace upgraded to Pro in demo mode",
      },
    });
    return org;
  });

  return { ok: true, value: toDomainOrg(updated) };
}

// ---------------------------------------------------------------------------
// Real workspace creation flows: milestones, invoices, deliverables, files,
// tasks, time tracking and user settings. Everything below is scoped to the
// signed-in user's organisation on the server.

export async function createMilestone(
  user: User,
  projectId: string,
  input: { title: string; dueDate: string },
): Promise<Result<Milestone>> {
  if (!isTeam(user)) {
    return { ok: false, status: 403, error: "Client accounts can't add milestones." };
  }
  const project = await visibleProject(user, projectId);
  if (!project) return { ok: false, status: 404, error: "That project doesn't exist." };
  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.milestone.create({
      data: {
        organisationId: user.organisationId,
        projectId: project.id,
        title: input.title.trim(),
        dueDate: input.dueDate,
      },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: project.clientId,
        actorName: user.name,
        action: "milestone.created",
        detail: `Added milestone ${row.title} to ${project.name}`,
      },
    });
    return row;
  });
  return { ok: true, value: toDomainMilestone(created) };
}

export async function setMilestoneDone(
  user: User,
  milestoneId: string,
  done: boolean,
): Promise<Result<Milestone>> {
  if (!isTeam(user)) {
    return { ok: false, status: 403, error: "Client accounts can't change milestones." };
  }
  const row = await prisma.milestone.findFirst({
    where: { id: milestoneId, organisationId: user.organisationId },
    include: { project: true },
  });
  if (!row) return { ok: false, status: 404, error: "That milestone doesn't exist." };
  const updated = await prisma.$transaction(async (tx) => {
    const next = await tx.milestone.update({ where: { id: row.id }, data: { done } });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: row.project.clientId,
        actorName: user.name,
        action: done ? "milestone.done" : "milestone.reopened",
        detail: `${row.title} ${done ? "marked done" : "reopened"} on ${row.project.name}`,
      },
    });
    return next;
  });
  return { ok: true, value: toDomainMilestone(updated) };
}

export async function createInvoice(
  user: User,
  projectId: string,
  input: { description: string; amountCents: number; currency: string; dueDate: string },
): Promise<Result<Invoice>> {
  if (!isTeam(user)) {
    return { ok: false, status: 403, error: "Client accounts can't raise invoices." };
  }
  const project = await visibleProject(user, projectId);
  if (!project) return { ok: false, status: 404, error: "That project doesn't exist." };
  const count = await prisma.invoice.count({
    where: { organisationId: user.organisationId },
  });
  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.invoice.create({
      data: {
        organisationId: user.organisationId,
        clientId: project.clientId,
        projectId: project.id,
        number: `INV-${1001 + count}`,
        description: input.description.trim(),
        amountCents: input.amountCents,
        currency: input.currency.toUpperCase(),
        status: "open",
        dueDate: input.dueDate,
      },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: project.clientId,
        actorName: user.name,
        action: "invoice.created",
        detail: `${row.number} raised for ${project.name}`,
      },
    });
    return row;
  });
  return { ok: true, value: toDomainInvoice(created) };
}

export interface UploadedFile {
  fileName: string;
  mimeType: string;
  data: Buffer;
}

export async function createDeliverable(
  user: User,
  projectId: string,
  input: {
    title: string;
    description: string;
    isFinal: boolean;
    invoiceId?: string;
    file?: UploadedFile;
  },
): Promise<Result<Deliverable>> {
  if (!isTeam(user)) {
    return { ok: false, status: 403, error: "Client accounts can't add deliverables." };
  }
  const project = await visibleProject(user, projectId);
  if (!project) return { ok: false, status: 404, error: "That project doesn't exist." };
  if (input.isFinal && !input.invoiceId) {
    return {
      ok: false,
      status: 400,
      error: "Pick the invoice that unlocks this final deliverable.",
    };
  }
  if (input.invoiceId) {
    const invoice = await prisma.invoice.findFirst({
      where: {
        id: input.invoiceId,
        projectId: project.id,
        organisationId: user.organisationId,
      },
    });
    if (!invoice) {
      return { ok: false, status: 400, error: "Pick an invoice from this project." };
    }
  }
  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.deliverable.create({
      data: {
        organisationId: user.organisationId,
        projectId: project.id,
        title: input.title.trim(),
        description: input.description.trim(),
        status: "draft",
        isFinal: input.isFinal,
        invoiceId: input.invoiceId ?? null,
      },
    });
    if (input.file) {
      await tx.fileVersion.create({
        data: {
          organisationId: user.organisationId,
          deliverableId: row.id,
          fileName: input.file.fileName,
          sizeKb: Math.max(1, Math.ceil(input.file.data.length / 1024)),
          version: 1,
          uploadedBy: user.name,
          mimeType: input.file.mimeType,
          data: new Uint8Array(input.file.data),
        },
      });
    }
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: project.clientId,
        actorName: user.name,
        action: "deliverable.created",
        detail: `Added ${input.isFinal ? "final " : ""}deliverable ${row.title} to ${project.name}`,
      },
    });
    return tx.deliverable.findUniqueOrThrow({
      where: { id: row.id },
      include: { files: { orderBy: { version: "desc" } } },
    });
  });
  return { ok: true, value: toDomainDeliverable(created) };
}

export async function addDeliverableFile(
  user: User,
  deliverableId: string,
  file: UploadedFile,
): Promise<Result<Deliverable>> {
  if (!isTeam(user)) {
    return { ok: false, status: 403, error: "Client accounts can't upload files." };
  }
  const row = await prisma.deliverable.findFirst({
    where: { id: deliverableId, organisationId: user.organisationId },
    include: { project: true, files: true },
  });
  if (!row) return { ok: false, status: 404, error: "That deliverable doesn't exist." };
  const version = row.files.reduce((max, f) => Math.max(max, f.version), 0) + 1;
  const updated = await prisma.$transaction(async (tx) => {
    await tx.fileVersion.create({
      data: {
        organisationId: user.organisationId,
        deliverableId: row.id,
        fileName: file.fileName,
        sizeKb: Math.max(1, Math.ceil(file.data.length / 1024)),
        version,
        uploadedBy: user.name,
        mimeType: file.mimeType,
        data: new Uint8Array(file.data),
      },
    });
    await tx.deliverable.update({
      where: { id: row.id },
      data: { updatedAt: new Date() },
    });
    await tx.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: row.project.clientId,
        actorName: user.name,
        action: "deliverable.file_added",
        detail: `Uploaded ${file.fileName} (v${version}) to ${row.title}`,
      },
    });
    return tx.deliverable.findUniqueOrThrow({
      where: { id: row.id },
      include: { files: { orderBy: { version: "desc" } } },
    });
  });
  return { ok: true, value: toDomainDeliverable(updated) };
}

export async function getFileForDownload(
  user: User,
  fileId: string,
): Promise<
  | { ok: true; fileName: string; mimeType: string; data: Buffer }
  | { ok: false; status: number; error: string }
> {
  const row = await prisma.fileVersion.findFirst({
    where: { id: fileId, organisationId: user.organisationId },
    include: {
      deliverable: { include: { project: true, invoice: true, files: true } },
    },
  });
  if (!row) return { ok: false, status: 404, error: "That file doesn't exist." };
  const project = toDomainProject(row.deliverable.project);
  const deliverable = toDomainDeliverable(row.deliverable);
  const invoice = row.deliverable.invoice
    ? toDomainInvoice(row.deliverable.invoice)
    : undefined;
  if (!canDownload(user, project, deliverable, invoice)) {
    return {
      ok: false,
      status: 403,
      error: "This final file is locked until its invoice is paid.",
    };
  }
  const data = row.data
    ? Buffer.from(row.data)
    : Buffer.from(
        `${row.fileName}\n\nThis is a seeded demo file record in Milestone, so there is no stored binary behind it yet. Files uploaded to a real workspace download exactly as uploaded.\n`,
        "utf8",
      );
  return {
    ok: true,
    fileName: row.data ? row.fileName : `${row.fileName}.txt`,
    mimeType: row.data ? row.mimeType : "text/plain; charset=utf-8",
    data,
  };
}

function toDomainTask(row: {
  id: string;
  organisationId: string;
  projectId: string | null;
  assigneeId: string | null;
  title: string;
  tag: string;
  priority: string;
  status: string;
  dueDate: string;
  progress: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
}): WorkspaceTask {
  return {
    id: row.id,
    organisationId: row.organisationId,
    projectId: row.projectId ?? undefined,
    assigneeId: row.assigneeId ?? undefined,
    title: row.title,
    tag: row.tag,
    priority: row.priority as TaskPriority,
    status: row.status as TaskStatus,
    dueDate: row.dueDate,
    progress: row.progress,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    completedAt: row.completedAt?.toISOString(),
  };
}

export async function listTasks(user: User): Promise<WorkspaceTask[]> {
  const rows = await prisma.task.findMany({
    where: isTeam(user)
      ? { organisationId: user.organisationId }
      : {
          organisationId: user.organisationId,
          OR: [
            { assigneeId: user.id },
            { project: { clientId: user.clientId ?? "__none__" } },
          ],
        },
    orderBy: [{ status: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toDomainTask);
}

export async function createTask(
  user: User,
  input: {
    title: string;
    tag: string;
    priority: TaskPriority;
    dueDate: string;
    projectId?: string;
  },
): Promise<Result<WorkspaceTask>> {
  if (input.projectId) {
    const project = await visibleProject(user, input.projectId);
    if (!project) return { ok: false, status: 400, error: "Pick a project you can see." };
  }
  const last = await prisma.task.findFirst({
    where: { organisationId: user.organisationId, status: "todo" },
    orderBy: { sortOrder: "desc" },
  });
  const created = await prisma.task.create({
    data: {
      organisationId: user.organisationId,
      projectId: input.projectId ?? null,
      assigneeId: user.id,
      title: input.title.trim(),
      tag: input.tag,
      priority: input.priority,
      status: "todo",
      dueDate: input.dueDate,
      progress: 0,
      sortOrder: (last?.sortOrder ?? 0) + 1,
    },
  });
  return { ok: true, value: toDomainTask(created) };
}

export async function updateTask(
  user: User,
  taskId: string,
  input: { status?: TaskStatus; progress?: number; sortOrder?: number },
): Promise<Result<WorkspaceTask>> {
  const row = await prisma.task.findFirst({
    where: { id: taskId, organisationId: user.organisationId },
    include: { project: true },
  });
  if (!row) return { ok: false, status: 404, error: "That task doesn't exist." };
  const visible =
    isTeam(user) ||
    row.assigneeId === user.id ||
    (row.project && user.clientId === row.project.clientId);
  if (!visible) return { ok: false, status: 404, error: "That task doesn't exist." };
  const status = input.status ?? (row.status as TaskStatus);
  const updated = await prisma.task.update({
    where: { id: row.id },
    data: {
      status,
      progress:
        input.progress !== undefined
          ? Math.max(0, Math.min(100, Math.round(input.progress)))
          : status === "done"
            ? 100
            : row.progress,
      sortOrder: input.sortOrder ?? row.sortOrder,
      updatedAt: new Date(),
      completedAt:
        status === "done" ? (row.completedAt ?? new Date()) : null,
    },
  });
  if (status === "done" && row.status !== "done") {
    await prisma.auditEntry.create({
      data: {
        organisationId: user.organisationId,
        clientId: row.project?.clientId,
        actorName: user.name,
        action: "task.completed",
        detail: `${user.name} completed ${row.title}`,
      },
    });
  }
  return { ok: true, value: toDomainTask(updated) };
}

export interface TimeTrackerState {
  accumulatedSeconds: number;
  runningSince: string | null;
  totalLoggedSeconds: number;
}

async function timeTrackerState(user: User): Promise<TimeTrackerState> {
  const entries = await prisma.timeEntry.findMany({
    where: { organisationId: user.organisationId, userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  const open = entries.find((e) => !e.closed);
  const totalLoggedSeconds = entries.reduce((sum, e) => {
    const running = e.runningSince
      ? Math.max(0, Math.floor((Date.now() - e.runningSince.getTime()) / 1000))
      : 0;
    return sum + e.seconds + running;
  }, 0);
  return {
    accumulatedSeconds: open?.seconds ?? 0,
    runningSince: open?.runningSince?.toISOString() ?? null,
    totalLoggedSeconds,
  };
}

export async function getTimeTracker(user: User): Promise<TimeTrackerState> {
  return timeTrackerState(user);
}

export async function setTimeTracker(
  user: User,
  action: "start" | "pause" | "stop",
): Promise<Result<TimeTrackerState>> {
  const open = await prisma.timeEntry.findFirst({
    where: { organisationId: user.organisationId, userId: user.id, closed: false },
    orderBy: { createdAt: "desc" },
  });
  const now = new Date();
  if (action === "start") {
    if (!open) {
      await prisma.timeEntry.create({
        data: {
          organisationId: user.organisationId,
          userId: user.id,
          seconds: 0,
          runningSince: now,
        },
      });
    } else if (!open.runningSince) {
      await prisma.timeEntry.update({
        where: { id: open.id },
        data: { runningSince: now, updatedAt: now },
      });
    }
  } else if (open) {
    const elapsed = open.runningSince
      ? Math.max(0, Math.floor((now.getTime() - open.runningSince.getTime()) / 1000))
      : 0;
    await prisma.timeEntry.update({
      where: { id: open.id },
      data: {
        seconds: open.seconds + elapsed,
        runningSince: null,
        closed: action === "stop",
        updatedAt: now,
      },
    });
  }
  return { ok: true, value: await timeTrackerState(user) };
}

export async function listWorkspaceUsers(user: User): Promise<User[]> {
  const rows = await prisma.user.findMany({
    where: isTeam(user)
      ? { organisationId: user.organisationId }
      : {
          organisationId: user.organisationId,
          OR: [{ role: { in: ["owner", "member"] } }, { id: user.id }],
        },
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
  return rows.map(toDomainUser);
}

export async function listTimeEntries(user: User) {
  const rows = await prisma.timeEntry.findMany({
    where: isTeam(user)
      ? { organisationId: user.organisationId }
      : { organisationId: user.organisationId, userId: user.id },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    seconds:
      row.seconds +
      (row.runningSince
        ? Math.max(0, Math.floor((Date.now() - row.runningSince.getTime()) / 1000))
        : 0),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

function parseNotifications(raw: string): boolean[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return [0, 1, 2, 3, 4].map((i) => Boolean(parsed[i]));
    }
  } catch {
    // fall through to defaults
  }
  return [true, true, true, false, false];
}

export async function getUserSettings(user: User): Promise<UserSettings> {
  const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  return {
    name: row.name,
    email: row.email,
    role: row.role as Role,
    bio: row.bio,
    timezone: row.timezone,
    accent: row.accent,
    weekStart: row.weekStart === 0 ? 0 : 1,
    notifications: parseNotifications(row.notifications),
  };
}

export async function updateUserSettings(
  user: User,
  input: Partial<{
    name: string;
    email: string;
    bio: string;
    timezone: string;
    accent: string;
    weekStart: 0 | 1;
    notifications: boolean[];
  }>,
): Promise<Result<UserSettings>> {
  if (input.email) {
    const email = input.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== user.id) {
      return { ok: false, status: 409, error: "An account with that email already exists." };
    }
    input = { ...input, email };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.email !== undefined ? { email: input.email } : {}),
      ...(input.bio !== undefined ? { bio: input.bio.trim() } : {}),
      ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
      ...(input.accent !== undefined ? { accent: input.accent } : {}),
      ...(input.weekStart !== undefined ? { weekStart: input.weekStart } : {}),
      ...(input.notifications !== undefined
        ? { notifications: JSON.stringify(input.notifications.slice(0, 5)) }
        : {}),
    },
  });
  return { ok: true, value: await getUserSettings(user) };
}
