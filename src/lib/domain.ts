// Core domain types and rules for Milestone.
// Everything in this file is pure logic with no framework or storage
// dependencies, so it can be unit tested on its own and reused later
// if the API moves out of Next.js.

export type Role = "owner" | "member" | "client";
export type InviteRole = "member" | "client";
export type InviteStatus = "pending" | "accepted" | "expired";

export type DeliverableStatus =
  | "draft"
  | "in_review"
  | "changes_requested"
  | "approved";

export type InvoiceStatus = "open" | "paid" | "void";
export type PlanId = "free" | "pro";

export interface User {
  id: string;
  organisationId: string;
  name: string;
  email: string;
  role: Role;
  // Only set for client users. Scopes them to one client's work.
  clientId?: string;
}

export interface Organisation {
  id: string;
  name: string;
  plan: PlanId;
}

export interface Client {
  id: string;
  organisationId: string;
  name: string;
  contactName: string;
  contactEmail: string;
}

export interface Project {
  id: string;
  organisationId: string;
  clientId: string;
  name: string;
  summary: string;
  dueDate: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  organisationId: string;
  projectId: string;
  title: string;
  dueDate: string;
  done: boolean;
}

export interface FileVersion {
  id: string;
  fileName: string;
  sizeKb: number;
  version: number;
  uploadedBy: string;
  uploadedAt: string;
}

export interface Deliverable {
  id: string;
  organisationId: string;
  projectId: string;
  milestoneId?: string;
  title: string;
  description: string;
  status: DeliverableStatus;
  // Final files stay locked for the client until the linked invoice is paid.
  isFinal: boolean;
  invoiceId?: string;
  files: FileVersion[];
  updatedAt: string;
}

export interface Invoice {
  id: string;
  organisationId: string;
  clientId: string;
  projectId: string;
  number: string;
  description: string;
  amountCents: number;
  currency: string;
  status: InvoiceStatus;
  dueDate: string;
  paidAt?: string;
}

export interface Comment {
  id: string;
  organisationId: string;
  projectId: string;
  deliverableId?: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  organisationId: string;
  clientId?: string;
  actorName: string;
  action: string;
  detail: string;
  createdAt: string;
}

export const PLANS: Record<
  PlanId,
  { name: string; priceLabel: string; maxProjects: number; maxClients: number }
> = {
  free: { name: "Free", priceLabel: "$0", maxProjects: 3, maxClients: 2 },
  pro: { name: "Pro", priceLabel: "$19/month", maxProjects: 50, maxClients: 50 },
};

export function isTeam(user: User): boolean {
  return user.role === "owner" || user.role === "member";
}

// Tenant isolation lives here. Team members see their whole organisation.
// Client users only see projects that belong to their own client record.
export function canViewProject(user: User, project: Project): boolean {
  if (project.organisationId !== user.organisationId) return false;
  if (isTeam(user)) return true;
  return user.clientId === project.clientId;
}

export function canViewInvoice(user: User, invoice: Invoice): boolean {
  if (invoice.organisationId !== user.organisationId) return false;
  if (isTeam(user)) return true;
  return user.clientId === invoice.clientId;
}

export function canManageProjects(user: User): boolean {
  return isTeam(user);
}

export function canManageClients(user: User): boolean {
  return isTeam(user);
}

export function canInviteUsers(user: User): boolean {
  return user.role === "owner";
}

export function canViewAuditEntry(user: User, entry: AuditEntry): boolean {
  if (entry.organisationId !== user.organisationId) return false;
  if (isTeam(user)) return true;
  return Boolean(user.clientId) && entry.clientId === user.clientId;
}

export function isValidInviteTarget(
  role: Role,
  clientId?: string | null,
): boolean {
  if (role === "client") return Boolean(clientId);
  if (role === "member") return !clientId;
  return false;
}

export function inviteStatus(
  invite: { expiresAt: Date | string; acceptedAt?: Date | string | null },
  now: Date = new Date(),
): InviteStatus {
  if (invite.acceptedAt) return "accepted";
  if (new Date(invite.expiresAt).getTime() <= now.getTime()) return "expired";
  return "pending";
}

export function canAcceptInvite(
  invite: { expiresAt: Date | string; acceptedAt?: Date | string | null },
  now: Date = new Date(),
): LimitCheck {
  if (invite.acceptedAt) {
    return {
      ok: false,
      reason: "This invite has already been used. Try signing in instead.",
    };
  }
  if (new Date(invite.expiresAt).getTime() <= now.getTime()) {
    return {
      ok: false,
      reason: "This invite has expired. Ask the workspace owner for a new link.",
    };
  }
  return { ok: true };
}

// Only the client the work belongs to can approve it. The team sending
// work for review cannot approve their own deliverable.
export function canReviewDeliverable(
  user: User,
  project: Project,
): boolean {
  return (
    user.role === "client" &&
    user.organisationId === project.organisationId &&
    user.clientId === project.clientId
  );
}

export function canComment(user: User, project: Project): boolean {
  return canViewProject(user, project);
}

// Payment gate: a final deliverable unlocks for the client only when its
// linked invoice is paid. Team members can always download their own work.
// Non-final files are never gated.
export function canDownload(
  user: User,
  project: Project,
  deliverable: Deliverable,
  invoice: Invoice | undefined,
): boolean {
  if (!canViewProject(user, project)) return false;
  if (isTeam(user)) return true;
  if (!deliverable.isFinal) return true;
  return invoice?.status === "paid";
}

const TRANSITIONS: Record<
  DeliverableStatus,
  { to: DeliverableStatus; by: "team" | "client"; label: string }[]
> = {
  draft: [{ to: "in_review", by: "team", label: "Send for review" }],
  in_review: [
    { to: "approved", by: "client", label: "Approve" },
    { to: "changes_requested", by: "client", label: "Request changes" },
  ],
  changes_requested: [
    { to: "in_review", by: "team", label: "Send updated version" },
  ],
  approved: [],
};

export function allowedTransitions(
  user: User,
  project: Project,
  deliverable: Deliverable,
): { to: DeliverableStatus; label: string }[] {
  return TRANSITIONS[deliverable.status]
    .filter((t) =>
      t.by === "team"
        ? isTeam(user) && user.organisationId === project.organisationId
        : canReviewDeliverable(user, project),
    )
    .map(({ to, label }) => ({ to, label }));
}

export function isValidTransition(
  user: User,
  project: Project,
  deliverable: Deliverable,
  to: DeliverableStatus,
): boolean {
  return allowedTransitions(user, project, deliverable).some(
    (t) => t.to === to,
  );
}

export type LimitCheck =
  | { ok: true }
  | { ok: false; reason: string };

export function checkProjectLimit(
  plan: PlanId,
  currentProjectCount: number,
): LimitCheck {
  const limit = PLANS[plan].maxProjects;
  if (currentProjectCount >= limit) {
    return {
      ok: false,
      reason: `The ${PLANS[plan].name} plan allows ${limit} projects. Upgrade to Pro to add more.`,
    };
  }
  return { ok: true };
}

export function checkClientLimit(
  plan: PlanId,
  currentClientCount: number,
): LimitCheck {
  const limit = PLANS[plan].maxClients;
  if (currentClientCount >= limit) {
    return {
      ok: false,
      reason: `The ${PLANS[plan].name} plan allows ${limit} clients. Upgrade to Pro to add more.`,
    };
  }
  return { ok: true };
}

export function formatMoney(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
  }).format(amountCents / 100);
}

export const STATUS_LABELS: Record<DeliverableStatus, string> = {
  draft: "Draft",
  in_review: "In review",
  changes_requested: "Changes requested",
  approved: "Approved",
};

export type TaskStatus = "todo" | "progress" | "review" | "done";
export type TaskPriority = "high" | "med" | "low";

export interface WorkspaceTask {
  id: string;
  organisationId: string;
  projectId?: string;
  assigneeId?: string;
  title: string;
  tag: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  progress: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface UserSettings {
  name: string;
  email: string;
  role: Role;
  bio: string;
  timezone: string;
  accent: string;
  weekStart: 0 | 1;
  notifications: boolean[];
}
