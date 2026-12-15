import { beforeEach, describe, expect, it } from "vitest";
import {
  addComment,
  createProject,
  getStore,
  payInvoiceDemo,
  resetStore,
  transitionDeliverable,
  upgradePlanDemo,
  visibleInvoices,
  visibleProject,
  visibleProjects,
} from "@/lib/store";
import { canDownload } from "@/lib/domain";

function users() {
  const store = getStore();
  const byEmail = (email: string) =>
    store.users.find((u) => u.email === email)!;
  return {
    owner: byEmail("owner@demo.milestone.app"),
    member: byEmail("member@demo.milestone.app"),
    harbourClient: byEmail("client@demo.milestone.app"),
    fernClient: byEmail("fern@demo.milestone.app"),
  };
}

beforeEach(() => {
  resetStore();
});

describe("visibility", () => {
  it("shows clients only their own projects and invoices", () => {
    const { harbourClient, owner } = users();
    expect(visibleProjects(owner)).toHaveLength(3);
    expect(visibleProjects(harbourClient)).toHaveLength(2);
    expect(visibleInvoices(harbourClient).map((i) => i.number)).toEqual([
      "INV-1002",
    ]);
    // Direct id access to another client's project looks like not found.
    expect(visibleProject(harbourClient, "project-brand")).toBeUndefined();
  });
});

describe("approval flow", () => {
  it("runs draft to in review to approved with the right people", () => {
    const { member, harbourClient } = users();
    const sent = transitionDeliverable(member, "del-forms-spec", "in_review");
    expect(sent.ok).toBe(true);

    const approved = transitionDeliverable(
      harbourClient,
      "del-forms-spec",
      "approved",
    );
    expect(approved.ok).toBe(true);
    if (approved.ok) expect(approved.value.status).toBe("approved");

    const actions = getStore().audit.map((a) => a.action);
    expect(actions).toContain("deliverable.in_review");
    expect(actions).toContain("deliverable.approved");
  });

  it("rejects approval by the wrong client and by the team", () => {
    const { member, fernClient } = users();
    const wrongClient = transitionDeliverable(fernClient, "del-homepage", "approved");
    expect(wrongClient.ok).toBe(false);
    if (!wrongClient.ok) expect(wrongClient.status).toBe(404);

    const team = transitionDeliverable(member, "del-homepage", "approved");
    expect(team.ok).toBe(false);
    if (!team.ok) expect(team.status).toBe(403);
  });

  it("rejects skipping steps in the flow", () => {
    const { harbourClient } = users();
    const skip = transitionDeliverable(harbourClient, "del-forms-spec", "approved");
    expect(skip.ok).toBe(false);
  });
});

describe("comments", () => {
  it("lets project members comment and blocks other clients", () => {
    const { harbourClient, fernClient } = users();
    const ok = addComment(harbourClient, {
      projectId: "project-website",
      body: "Looks good, one small tweak on the header.",
    });
    expect(ok.ok).toBe(true);

    const blocked = addComment(fernClient, {
      projectId: "project-website",
      body: "I shouldn't be able to post here.",
    });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.status).toBe(404);
  });

  it("rejects a deliverable that belongs to another project", () => {
    const { harbourClient } = users();
    const result = addComment(harbourClient, {
      projectId: "project-website",
      deliverableId: "del-logo",
      body: "Wrong project.",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
  });
});

describe("projects and plan limits", () => {
  it("blocks new projects at the free limit, then allows them after upgrade", () => {
    const { owner } = users();
    const blocked = createProject(owner, {
      name: "One project too many",
      clientId: "client-harbour",
      summary: "",
      dueDate: "2027-03-01",
    });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.status).toBe(403);
      expect(blocked.error).toContain("Upgrade to Pro");
    }

    expect(upgradePlanDemo(owner).ok).toBe(true);
    const created = createProject(owner, {
      name: "Spring booking page",
      clientId: "client-harbour",
      summary: "Short project.",
      dueDate: "2027-03-01",
    });
    expect(created.ok).toBe(true);
  });

  it("stops clients creating projects and members changing the plan", () => {
    const { member, harbourClient } = users();
    const byClient = createProject(harbourClient, {
      name: "Client made project",
      clientId: "client-harbour",
      summary: "",
      dueDate: "2027-03-01",
    });
    expect(byClient.ok).toBe(false);

    const upgrade = upgradePlanDemo(member);
    expect(upgrade.ok).toBe(false);
    if (!upgrade.ok) expect(upgrade.status).toBe(403);
  });
});

describe("demo payment and the payment gate", () => {
  it("unlocks final files once the invoice is paid", () => {
    const { harbourClient } = users();
    const store = getStore();
    const project = store.projects.find((p) => p.id === "project-website")!;
    const deliverable = store.deliverables.find((d) => d.id === "del-brand-pack")!;
    const invoice = store.invoices.find((i) => i.id === "inv-1002")!;

    expect(canDownload(harbourClient, project, deliverable, invoice)).toBe(false);

    const paid = payInvoiceDemo(harbourClient, "inv-1002");
    expect(paid.ok).toBe(true);
    expect(canDownload(harbourClient, project, deliverable, invoice)).toBe(true);
    expect(getStore().audit[0].action).toBe("invoice.paid");
  });

  it("won't let one client pay another client's invoice", () => {
    const { fernClient } = users();
    const result = payInvoiceDemo(fernClient, "inv-1002");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(404);
  });

  it("rejects paying an invoice twice", () => {
    const { fernClient } = users();
    const result = payInvoiceDemo(fernClient, "inv-1001");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
  });
});
