// In-memory data store with seeded demo data.
//
// This is deliberate for the first pass. The demo runs with no database,
// no accounts and no external services, so anyone can clone the repo and
// try it straight away. Data resets when the server restarts.
//
// The store sits behind plain functions so the next pass can swap it for
// PostgreSQL and Prisma without touching pages or API routes. Every query
// is scoped by organisation, and client users are scoped to their client.

import {
  AuditEntry,
  Client,
  Comment,
  Deliverable,
  Invoice,
  Milestone,
  Organisation,
  Project,
  User,
  canViewInvoice,
  canViewProject,
  checkProjectLimit,
  isValidTransition,
  DeliverableStatus,
} from "./domain";

export interface Store {
  organisation: Organisation;
  users: User[];
  clients: Client[];
  projects: Project[];
  milestones: Milestone[];
  deliverables: Deliverable[];
  invoices: Invoice[];
  comments: Comment[];
  audit: AuditEntry[];
}

const ORG = "org-northwind";

function seed(): Store {
  return {
    organisation: { id: ORG, name: "Northwind Studio (demo)", plan: "free" },
    users: [
      {
        id: "user-owner",
        organisationId: ORG,
        name: "Alex North",
        email: "owner@demo.milestone.app",
        role: "owner",
        demoPassword: "demo-owner",
      },
      {
        id: "user-member",
        organisationId: ORG,
        name: "Sam Rivera",
        email: "member@demo.milestone.app",
        role: "member",
        demoPassword: "demo-member",
      },
      {
        id: "user-client-harbour",
        organisationId: ORG,
        name: "Priya Shah",
        email: "client@demo.milestone.app",
        role: "client",
        clientId: "client-harbour",
        demoPassword: "demo-client",
      },
      {
        id: "user-client-fern",
        organisationId: ORG,
        name: "Tom Becker",
        email: "fern@demo.milestone.app",
        role: "client",
        clientId: "client-fern",
        demoPassword: "demo-client",
      },
    ],
    clients: [
      {
        id: "client-harbour",
        organisationId: ORG,
        name: "Harbour Dental (demo client)",
        contactName: "Priya Shah",
        contactEmail: "client@demo.milestone.app",
      },
      {
        id: "client-fern",
        organisationId: ORG,
        name: "Fern Bakery (demo client)",
        contactName: "Tom Becker",
        contactEmail: "fern@demo.milestone.app",
      },
    ],
    projects: [
      {
        id: "project-website",
        organisationId: ORG,
        clientId: "client-harbour",
        name: "Harbour Dental website rebuild",
        summary:
          "New marketing site with online booking. Design approved, build in progress.",
        dueDate: "2027-01-20",
        createdAt: "2026-12-01T09:00:00.000Z",
      },
      {
        id: "project-brand",
        organisationId: ORG,
        clientId: "client-fern",
        name: "Fern Bakery brand refresh",
        summary: "Logo, packaging labels and a simple one page site.",
        dueDate: "2027-01-10",
        createdAt: "2026-12-03T09:00:00.000Z",
      },
      {
        id: "project-portal",
        organisationId: ORG,
        clientId: "client-harbour",
        name: "Patient forms portal",
        summary: "Secure intake forms that feed the practice system.",
        dueDate: "2027-02-14",
        createdAt: "2026-12-08T09:00:00.000Z",
      },
    ],
    milestones: [
      { id: "ms-1", organisationId: ORG, projectId: "project-website", title: "Design sign-off", dueDate: "2026-12-18", done: true },
      { id: "ms-2", organisationId: ORG, projectId: "project-website", title: "Build and content load", dueDate: "2027-01-08", done: false },
      { id: "ms-3", organisationId: ORG, projectId: "project-website", title: "Launch", dueDate: "2027-01-20", done: false },
      { id: "ms-4", organisationId: ORG, projectId: "project-brand", title: "Logo concepts", dueDate: "2026-12-20", done: false },
      { id: "ms-5", organisationId: ORG, projectId: "project-portal", title: "Form fields agreed", dueDate: "2026-12-22", done: false },
    ],
    deliverables: [
      {
        id: "del-homepage",
        organisationId: ORG,
        projectId: "project-website",
        milestoneId: "ms-1",
        title: "Homepage design",
        description: "Final homepage layout with booking call to action.",
        status: "in_review",
        isFinal: false,
        files: [
          { id: "f1", fileName: "homepage-design-v2.pdf", sizeKb: 1840, version: 2, uploadedBy: "Sam Rivera", uploadedAt: "2026-12-12T10:30:00.000Z" },
          { id: "f2", fileName: "homepage-design-v1.pdf", sizeKb: 1620, version: 1, uploadedBy: "Sam Rivera", uploadedAt: "2026-12-09T15:00:00.000Z" },
        ],
        updatedAt: "2026-12-12T10:30:00.000Z",
      },
      {
        id: "del-brand-pack",
        organisationId: ORG,
        projectId: "project-website",
        title: "Final website files",
        description: "Production build and source files. Unlocks when invoice INV-1002 is paid.",
        status: "approved",
        isFinal: true,
        invoiceId: "inv-1002",
        files: [
          { id: "f3", fileName: "harbour-dental-site-final.zip", sizeKb: 9210, version: 1, uploadedBy: "Alex North", uploadedAt: "2026-12-13T09:15:00.000Z" },
        ],
        updatedAt: "2026-12-13T09:15:00.000Z",
      },
      {
        id: "del-logo",
        organisationId: ORG,
        projectId: "project-brand",
        milestoneId: "ms-4",
        title: "Logo concepts, round one",
        description: "Three directions with notes on each.",
        status: "changes_requested",
        isFinal: false,
        files: [
          { id: "f4", fileName: "logo-concepts-v1.pdf", sizeKb: 940, version: 1, uploadedBy: "Sam Rivera", uploadedAt: "2026-12-11T14:00:00.000Z" },
        ],
        updatedAt: "2026-12-12T08:20:00.000Z",
      },
      {
        id: "del-forms-spec",
        organisationId: ORG,
        projectId: "project-portal",
        milestoneId: "ms-5",
        title: "Intake form specification",
        description: "Fields, validation rules and what happens on submit.",
        status: "draft",
        isFinal: false,
        files: [],
        updatedAt: "2026-12-10T11:00:00.000Z",
      },
      {
        id: "del-labels",
        organisationId: ORG,
        projectId: "project-brand",
        title: "Packaging labels, final print files",
        description: "Print ready labels. Invoice INV-1001 is already paid, so these are unlocked.",
        status: "approved",
        isFinal: true,
        invoiceId: "inv-1001",
        files: [
          { id: "f5", fileName: "fern-labels-print.zip", sizeKb: 4310, version: 1, uploadedBy: "Alex North", uploadedAt: "2026-12-08T16:40:00.000Z" },
        ],
        updatedAt: "2026-12-08T16:40:00.000Z",
      },
    ],
    invoices: [
      {
        id: "inv-1001",
        organisationId: ORG,
        clientId: "client-fern",
        projectId: "project-brand",
        number: "INV-1001",
        description: "Packaging label design and print files",
        amountCents: 65000,
        currency: "GBP",
        status: "paid",
        dueDate: "2026-12-10",
        paidAt: "2026-12-08T17:05:00.000Z",
      },
      {
        id: "inv-1002",
        organisationId: ORG,
        clientId: "client-harbour",
        projectId: "project-website",
        number: "INV-1002",
        description: "Website build, final payment",
        amountCents: 180000,
        currency: "GBP",
        status: "open",
        dueDate: "2026-12-28",
      },
    ],
    comments: [
      {
        id: "c1",
        organisationId: ORG,
        projectId: "project-website",
        deliverableId: "del-homepage",
        authorId: "user-member",
        authorName: "Sam Rivera",
        body: "I've moved the booking button up so it's visible without scrolling on mobile. Let me know what you think.",
        createdAt: "2026-12-12T10:32:00.000Z",
      },
      {
        id: "c2",
        organisationId: ORG,
        projectId: "project-brand",
        deliverableId: "del-logo",
        authorId: "user-client-fern",
        authorName: "Tom Becker",
        body: "Direction two feels right. Could we see it in the darker green before I sign it off?",
        createdAt: "2026-12-12T08:20:00.000Z",
      },
    ],
    audit: [
      { id: "a1", organisationId: ORG, actorName: "Tom Becker", action: "invoice.paid", detail: "INV-1001 marked paid, final label files unlocked", createdAt: "2026-12-08T17:05:00.000Z" },
      { id: "a2", organisationId: ORG, actorName: "Sam Rivera", action: "deliverable.in_review", detail: "Homepage design sent for review", createdAt: "2026-12-12T10:30:00.000Z" },
    ],
  };
}

// Keep one store across hot reloads in development.
const globalStore = globalThis as unknown as { __milestoneStore?: Store };
export function getStore(): Store {
  if (!globalStore.__milestoneStore) {
    globalStore.__milestoneStore = seed();
  }
  return globalStore.__milestoneStore;
}

// Test helper. Resets the demo data to a known state.
export function resetStore(): Store {
  globalStore.__milestoneStore = seed();
  return globalStore.__milestoneStore;
}

function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function logAudit(
  store: Store,
  actorName: string,
  action: string,
  detail: string,
): void {
  store.audit.unshift({
    id: newId("audit"),
    organisationId: store.organisation.id,
    actorName,
    action,
    detail,
    createdAt: new Date().toISOString(),
  });
}

export function findUserByEmail(email: string): User | undefined {
  return getStore().users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );
}

export function findUserById(id: string): User | undefined {
  return getStore().users.find((u) => u.id === id);
}

export function visibleProjects(user: User): Project[] {
  return getStore().projects.filter((p) => canViewProject(user, p));
}

export function visibleProject(user: User, id: string): Project | undefined {
  const project = getStore().projects.find((p) => p.id === id);
  if (!project || !canViewProject(user, project)) return undefined;
  return project;
}

export function visibleInvoices(user: User): Invoice[] {
  return getStore().invoices.filter((i) => canViewInvoice(user, i));
}

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; status: number; error: string };

export function createProject(
  user: User,
  input: { name: string; clientId: string; summary: string; dueDate: string },
): Result<Project> {
  const store = getStore();
  if (user.role === "client") {
    return { ok: false, status: 403, error: "Client accounts can't create projects." };
  }
  const client = store.clients.find(
    (c) => c.id === input.clientId && c.organisationId === user.organisationId,
  );
  if (!client) {
    return { ok: false, status: 400, error: "Pick a client that belongs to your workspace." };
  }
  const limit = checkProjectLimit(store.organisation.plan, store.projects.length);
  if (!limit.ok) {
    return { ok: false, status: 403, error: limit.reason };
  }
  const project: Project = {
    id: newId("project"),
    organisationId: user.organisationId,
    clientId: input.clientId,
    name: input.name,
    summary: input.summary,
    dueDate: input.dueDate,
    createdAt: new Date().toISOString(),
  };
  store.projects.unshift(project);
  logAudit(store, user.name, "project.created", `Created project ${project.name}`);
  return { ok: true, value: project };
}

export function transitionDeliverable(
  user: User,
  deliverableId: string,
  to: DeliverableStatus,
): Result<Deliverable> {
  const store = getStore();
  const deliverable = store.deliverables.find((d) => d.id === deliverableId);
  if (!deliverable) {
    return { ok: false, status: 404, error: "That deliverable doesn't exist." };
  }
  const project = store.projects.find((p) => p.id === deliverable.projectId);
  if (!project || !canViewProject(user, project)) {
    // Same response as not found, so client users can't probe for other
    // clients' work by guessing ids.
    return { ok: false, status: 404, error: "That deliverable doesn't exist." };
  }
  if (!isValidTransition(user, project, deliverable, to)) {
    return {
      ok: false,
      status: 403,
      error: `You can't move this from ${deliverable.status.replaceAll("_", " ")} to ${to.replaceAll("_", " ")}.`,
    };
  }
  deliverable.status = to;
  deliverable.updatedAt = new Date().toISOString();
  logAudit(
    store,
    user.name,
    `deliverable.${to}`,
    `${deliverable.title} moved to ${to.replaceAll("_", " ")}`,
  );
  return { ok: true, value: deliverable };
}

export function addComment(
  user: User,
  input: { projectId: string; deliverableId?: string; body: string },
): Result<Comment> {
  const store = getStore();
  const project = visibleProject(user, input.projectId);
  if (!project) {
    return { ok: false, status: 404, error: "That project doesn't exist." };
  }
  if (input.deliverableId) {
    const deliverable = store.deliverables.find(
      (d) => d.id === input.deliverableId && d.projectId === project.id,
    );
    if (!deliverable) {
      return { ok: false, status: 400, error: "That deliverable isn't part of this project." };
    }
  }
  const comment: Comment = {
    id: newId("comment"),
    organisationId: user.organisationId,
    projectId: project.id,
    deliverableId: input.deliverableId,
    authorId: user.id,
    authorName: user.name,
    body: input.body,
    createdAt: new Date().toISOString(),
  };
  store.comments.push(comment);
  logAudit(store, user.name, "comment.created", `Commented on ${project.name}`);
  return { ok: true, value: comment };
}

// Demo payment. This does not touch Stripe or move real money. It exists so
// reviewers can see the payment gate unlock. The real flow will create a
// Stripe Checkout session and only mark invoices paid from a verified
// webhook. See the README roadmap.
export function payInvoiceDemo(user: User, invoiceId: string): Result<Invoice> {
  const store = getStore();
  const invoice = store.invoices.find((i) => i.id === invoiceId);
  if (!invoice || !canViewInvoice(user, invoice)) {
    return { ok: false, status: 404, error: "That invoice doesn't exist." };
  }
  if (invoice.status === "paid") {
    return { ok: false, status: 400, error: "This invoice is already paid." };
  }
  invoice.status = "paid";
  invoice.paidAt = new Date().toISOString();
  logAudit(
    store,
    user.name,
    "invoice.paid",
    `${invoice.number} paid in demo mode, linked final files unlocked`,
  );
  return { ok: true, value: invoice };
}

export function upgradePlanDemo(user: User): Result<Organisation> {
  const store = getStore();
  if (user.role !== "owner") {
    return { ok: false, status: 403, error: "Only the workspace owner can change the plan." };
  }
  store.organisation.plan = "pro";
  logAudit(store, user.name, "plan.upgraded", "Workspace upgraded to Pro in demo mode");
  return { ok: true, value: store.organisation };
}
