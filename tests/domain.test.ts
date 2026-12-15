import { describe, expect, it } from "vitest";
import {
  canDownload,
  canReviewDeliverable,
  canViewInvoice,
  canViewProject,
  checkClientLimit,
  checkProjectLimit,
  isValidTransition,
} from "@/lib/domain";
import { getStore, resetStore } from "@/lib/store";

function setup() {
  const store = resetStore();
  const byEmail = (email: string) =>
    store.users.find((u) => u.email === email)!;
  return {
    store,
    owner: byEmail("owner@demo.milestone.app"),
    member: byEmail("member@demo.milestone.app"),
    harbourClient: byEmail("client@demo.milestone.app"),
    fernClient: byEmail("fern@demo.milestone.app"),
    website: store.projects.find((p) => p.id === "project-website")!,
    brand: store.projects.find((p) => p.id === "project-brand")!,
  };
}

describe("permissions and tenant isolation", () => {
  it("lets team members see every project in their organisation", () => {
    const { owner, member, website, brand } = setup();
    expect(canViewProject(owner, website)).toBe(true);
    expect(canViewProject(member, brand)).toBe(true);
  });

  it("scopes client users to their own projects only", () => {
    const { harbourClient, fernClient, website, brand } = setup();
    expect(canViewProject(harbourClient, website)).toBe(true);
    expect(canViewProject(harbourClient, brand)).toBe(false);
    expect(canViewProject(fernClient, website)).toBe(false);
    expect(canViewProject(fernClient, brand)).toBe(true);
  });

  it("scopes client users to their own invoices only", () => {
    const { store, harbourClient } = setup();
    const own = store.invoices.find((i) => i.id === "inv-1002")!;
    const other = store.invoices.find((i) => i.id === "inv-1001")!;
    expect(canViewInvoice(harbourClient, own)).toBe(true);
    expect(canViewInvoice(harbourClient, other)).toBe(false);
  });

  it("blocks users from another organisation entirely", () => {
    const { owner, website } = setup();
    const outsider = { ...owner, organisationId: "org-someone-else" };
    expect(canViewProject(outsider, website)).toBe(false);
  });

  it("only lets the owning client review a deliverable", () => {
    const { owner, member, harbourClient, fernClient, website } = setup();
    expect(canReviewDeliverable(harbourClient, website)).toBe(true);
    expect(canReviewDeliverable(fernClient, website)).toBe(false);
    expect(canReviewDeliverable(owner, website)).toBe(false);
    expect(canReviewDeliverable(member, website)).toBe(false);
  });
});

describe("deliverable status flow", () => {
  it("allows the team to send work for review, then the client to approve", () => {
    const { store, member, harbourClient, website } = setup();
    const draft = store.deliverables.find((d) => d.id === "del-forms-spec")!;
    const portal = store.projects.find((p) => p.id === draft.projectId)!;
    expect(isValidTransition(member, portal, draft, "in_review")).toBe(true);
    expect(isValidTransition(harbourClient, portal, draft, "in_review")).toBe(false);

    const inReview = store.deliverables.find((d) => d.id === "del-homepage")!;
    expect(isValidTransition(harbourClient, website, inReview, "approved")).toBe(true);
    expect(
      isValidTransition(harbourClient, website, inReview, "changes_requested"),
    ).toBe(true);
    // The team can't approve their own work.
    expect(isValidTransition(member, website, inReview, "approved")).toBe(false);
  });

  it("treats approved as final", () => {
    const { store, member, harbourClient, website } = setup();
    const approved = store.deliverables.find((d) => d.id === "del-brand-pack")!;
    expect(isValidTransition(member, website, approved, "in_review")).toBe(false);
    expect(isValidTransition(harbourClient, website, approved, "changes_requested")).toBe(false);
  });
});

describe("payment gate", () => {
  it("locks final files for the client until the invoice is paid", () => {
    const { store, owner, harbourClient, fernClient, website, brand } = setup();
    const locked = store.deliverables.find((d) => d.id === "del-brand-pack")!;
    const unpaid = store.invoices.find((i) => i.id === "inv-1002")!;
    expect(canDownload(harbourClient, website, locked, unpaid)).toBe(false);
    // The team can always reach their own files.
    expect(canDownload(owner, website, locked, unpaid)).toBe(true);

    const unlocked = store.deliverables.find((d) => d.id === "del-labels")!;
    const paid = store.invoices.find((i) => i.id === "inv-1001")!;
    expect(canDownload(fernClient, brand, unlocked, paid)).toBe(true);
    // Another client gets nothing, paid or not.
    expect(canDownload(harbourClient, brand, unlocked, paid)).toBe(false);
  });

  it("never gates non-final files", () => {
    const { store, harbourClient, website } = setup();
    const review = store.deliverables.find((d) => d.id === "del-homepage")!;
    expect(canDownload(harbourClient, website, review, undefined)).toBe(true);
  });
});

describe("plan limits", () => {
  it("enforces the free plan project and client limits", () => {
    expect(checkProjectLimit("free", 2).ok).toBe(true);
    expect(checkProjectLimit("free", 3).ok).toBe(false);
    expect(checkClientLimit("free", 1).ok).toBe(true);
    expect(checkClientLimit("free", 2).ok).toBe(false);
  });

  it("gives Pro much higher limits", () => {
    expect(checkProjectLimit("pro", 3).ok).toBe(true);
    expect(checkProjectLimit("pro", 50).ok).toBe(false);
  });

  it("explains the limit in plain words", () => {
    const result = checkProjectLimit("free", 3);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("Upgrade to Pro");
  });
});

describe("seed data sanity", () => {
  it("uses Fernwood Studio as the demo organisation", () => {
    const { store } = setup();
    expect(store.organisation.id).toBe("org-fernwood");
    expect(store.organisation.name).toBe("Fernwood Studio (demo)");
  });

  it("starts on the free plan at the project limit, so limits are visible", () => {
    const { store } = setup();
    expect(store.organisation.plan).toBe("free");
    expect(checkProjectLimit("free", store.projects.length).ok).toBe(false);
    expect(getStore().projects.length).toBe(3);
  });
});
