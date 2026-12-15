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
} from "./domain";

export const DEMO_ORG_ID = "org-fernwood";

export interface DemoSeedUser extends User {
  demoPassword: string;
}

export interface DemoSeedData {
  organisation: Organisation;
  users: DemoSeedUser[];
  clients: Client[];
  projects: Project[];
  milestones: Milestone[];
  deliverables: Deliverable[];
  invoices: Invoice[];
  comments: Comment[];
  audit: AuditEntry[];
}

export function buildDemoSeedData(): DemoSeedData {
  return {
    organisation: { id: DEMO_ORG_ID, name: "Fernwood Studio (demo)", plan: "free" },
    users: [
      {
        id: "user-owner",
        organisationId: DEMO_ORG_ID,
        name: "Alex Reid",
        email: "owner@demo.milestone.app",
        role: "owner",
        demoPassword: "demo-owner",
      },
      {
        id: "user-member",
        organisationId: DEMO_ORG_ID,
        name: "Sam Rivera",
        email: "member@demo.milestone.app",
        role: "member",
        demoPassword: "demo-member",
      },
      {
        id: "user-client-harbour",
        organisationId: DEMO_ORG_ID,
        name: "Priya Shah",
        email: "client@demo.milestone.app",
        role: "client",
        clientId: "client-harbour",
        demoPassword: "demo-client",
      },
      {
        id: "user-client-fern",
        organisationId: DEMO_ORG_ID,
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
        organisationId: DEMO_ORG_ID,
        name: "Harbour Dental (demo client)",
        contactName: "Priya Shah",
        contactEmail: "client@demo.milestone.app",
      },
      {
        id: "client-fern",
        organisationId: DEMO_ORG_ID,
        name: "Fern Bakery (demo client)",
        contactName: "Tom Becker",
        contactEmail: "fern@demo.milestone.app",
      },
    ],
    projects: [
      {
        id: "project-website",
        organisationId: DEMO_ORG_ID,
        clientId: "client-harbour",
        name: "Harbour Dental website rebuild",
        summary:
          "New marketing site with online booking. Design approved, build in progress.",
        dueDate: "2027-01-20",
        createdAt: "2026-12-01T09:00:00.000Z",
      },
      {
        id: "project-brand",
        organisationId: DEMO_ORG_ID,
        clientId: "client-fern",
        name: "Fern Bakery brand refresh",
        summary: "Logo, packaging labels and a simple one page site.",
        dueDate: "2027-01-10",
        createdAt: "2026-12-03T09:00:00.000Z",
      },
      {
        id: "project-portal",
        organisationId: DEMO_ORG_ID,
        clientId: "client-harbour",
        name: "Patient forms portal",
        summary: "Secure intake forms that feed the practice system.",
        dueDate: "2027-02-14",
        createdAt: "2026-12-08T09:00:00.000Z",
      },
    ],
    milestones: [
      { id: "ms-1", organisationId: DEMO_ORG_ID, projectId: "project-website", title: "Design sign-off", dueDate: "2026-12-18", done: true },
      { id: "ms-2", organisationId: DEMO_ORG_ID, projectId: "project-website", title: "Build and content load", dueDate: "2027-01-08", done: false },
      { id: "ms-3", organisationId: DEMO_ORG_ID, projectId: "project-website", title: "Launch", dueDate: "2027-01-20", done: false },
      { id: "ms-4", organisationId: DEMO_ORG_ID, projectId: "project-brand", title: "Logo concepts", dueDate: "2026-12-20", done: false },
      { id: "ms-5", organisationId: DEMO_ORG_ID, projectId: "project-portal", title: "Form fields agreed", dueDate: "2026-12-22", done: false },
    ],
    deliverables: [
      {
        id: "del-homepage",
        organisationId: DEMO_ORG_ID,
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
        organisationId: DEMO_ORG_ID,
        projectId: "project-website",
        title: "Final website files",
        description: "Production build and source files. Unlocks when invoice INV-1002 is paid.",
        status: "approved",
        isFinal: true,
        invoiceId: "inv-1002",
        files: [
          { id: "f3", fileName: "harbour-dental-site-final.zip", sizeKb: 9210, version: 1, uploadedBy: "Alex Reid", uploadedAt: "2026-12-13T09:15:00.000Z" },
        ],
        updatedAt: "2026-12-13T09:15:00.000Z",
      },
      {
        id: "del-logo",
        organisationId: DEMO_ORG_ID,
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
        organisationId: DEMO_ORG_ID,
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
        organisationId: DEMO_ORG_ID,
        projectId: "project-brand",
        title: "Packaging labels, final print files",
        description: "Print ready labels. Invoice INV-1001 is already paid, so these are unlocked.",
        status: "approved",
        isFinal: true,
        invoiceId: "inv-1001",
        files: [
          { id: "f5", fileName: "fern-labels-print.zip", sizeKb: 4310, version: 1, uploadedBy: "Alex Reid", uploadedAt: "2026-12-08T16:40:00.000Z" },
        ],
        updatedAt: "2026-12-08T16:40:00.000Z",
      },
    ],
    invoices: [
      {
        id: "inv-1001",
        organisationId: DEMO_ORG_ID,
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
        organisationId: DEMO_ORG_ID,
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
        organisationId: DEMO_ORG_ID,
        projectId: "project-website",
        deliverableId: "del-homepage",
        authorId: "user-member",
        authorName: "Sam Rivera",
        body: "I've moved the booking button up so it's visible without scrolling on mobile. Let me know what you think.",
        createdAt: "2026-12-12T10:32:00.000Z",
      },
      {
        id: "c2",
        organisationId: DEMO_ORG_ID,
        projectId: "project-brand",
        deliverableId: "del-logo",
        authorId: "user-client-fern",
        authorName: "Tom Becker",
        body: "Direction two feels right. Could we see it in the darker green before I sign it off?",
        createdAt: "2026-12-12T08:20:00.000Z",
      },
    ],
    audit: [
      { id: "a1", organisationId: DEMO_ORG_ID, clientId: "client-fern", actorName: "Tom Becker", action: "invoice.paid", detail: "INV-1001 marked paid, final label files unlocked", createdAt: "2026-12-08T17:05:00.000Z" },
      { id: "a2", organisationId: DEMO_ORG_ID, clientId: "client-harbour", actorName: "Sam Rivera", action: "deliverable.in_review", detail: "Homepage design sent for review", createdAt: "2026-12-12T10:30:00.000Z" },
    ],
  };
}
