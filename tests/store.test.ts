import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { canDownload } from "@/lib/domain";
import { signupOwner } from "@/lib/accounts";
import {
  addComment,
  addDeliverableFile,
  createClient,
  createDeliverable,
  createInvoice,
  createMilestone,
  createProject,
  createTask,
  getFileForDownload,
  getTimeTracker,
  getUserSettings,
  listTasks,
  setMilestoneDone,
  setTimeTracker,
  updateTask,
  updateUserSettings,
  getProjectDetail,
  payInvoiceDemo,
  transitionDeliverable,
  upgradePlanDemo,
  visibleActivity,
  visibleClients,
  visibleInvoices,
  visibleProject,
  visibleProjects,
} from "@/lib/store";
import { seedDemoWorkspace } from "../prisma/seed";

async function users() {
  const rows = await prisma.user.findMany({
    where: { organisationId: "org-fernwood" },
  });
  const byEmail = (email: string) => {
    const u = rows.find((row) => row.email === email)!;
    return {
      id: u.id,
      organisationId: u.organisationId,
      name: u.name,
      email: u.email,
      role: u.role as "owner" | "member" | "client",
      clientId: u.clientId ?? undefined,
    };
  };
  return {
    owner: byEmail("owner@demo.milestone.app"),
    member: byEmail("member@demo.milestone.app"),
    harbourClient: byEmail("client@demo.milestone.app"),
    fernClient: byEmail("fern@demo.milestone.app"),
  };
}

beforeEach(async () => {
  await prisma.organisation.deleteMany({});
  await seedDemoWorkspace(prisma);
});

describe("visibility and tenant isolation", () => {
  it("shows clients only their own projects and invoices", async () => {
    const { harbourClient, owner } = await users();
    expect(await visibleProjects(owner)).toHaveLength(3);
    expect(await visibleProjects(harbourClient)).toHaveLength(2);
    const harbourInvoices = await visibleInvoices(harbourClient);
    expect(harbourInvoices.map((i) => i.number)).toEqual(["INV-1002"]);
    // Direct id access to another client's project looks like not found.
    expect(await visibleProject(harbourClient, "project-brand")).toBeNull();
    expect(await getProjectDetail(harbourClient, "project-brand")).toBeNull();
  });

  it("isolates organisations completely at the database layer", async () => {
    const { owner: fernwoodOwner } = await users();
    const signup = await signupOwner({
      name: "Claire Bennett",
      organisationName: "Cedar Design",
      email: "claire@cedardesign.example",
      password: "cedar-password-1",
    });
    expect(signup.ok).toBe(true);
    if (!signup.ok) return;
    const cedarOwner = signup.value.user;

    const cedarClient = await createClient(cedarOwner, {
      name: "Oakridge Books",
      contactName: "Maya Patel",
      contactEmail: "maya@oakridge.example",
    });
    expect(cedarClient.ok).toBe(true);
    if (!cedarClient.ok) return;

    const cedarProject = await createProject(cedarOwner, {
      name: "Oakridge catalogue site",
      clientId: cedarClient.value.id,
      summary: "Spring book list.",
      dueDate: "2027-03-10",
    });
    expect(cedarProject.ok).toBe(true);
    if (!cedarProject.ok) return;

    expect(await visibleProjects(cedarOwner)).toHaveLength(1);
    expect(await visibleClients(cedarOwner)).toHaveLength(1);
    expect(await visibleProject(cedarOwner, "project-website")).toBeNull();
    expect(await visibleProject(fernwoodOwner, cedarProject.value.id)).toBeNull();

    // Cross-org client reference on project creation is blocked.
    const crossClientProject = await createProject(fernwoodOwner, {
      name: "Should fail",
      clientId: cedarClient.value.id,
      summary: "",
      dueDate: "2027-03-10",
    });
    expect(crossClientProject.ok).toBe(false);
    if (!crossClientProject.ok) expect(crossClientProject.status).toBe(400);

    // Cross-org deliverable transition and invoice payment return 404.
    const crossDel = await transitionDeliverable(
      cedarOwner,
      "del-homepage",
      "approved",
    );
    expect(crossDel.ok).toBe(false);
    if (!crossDel.ok) expect(crossDel.status).toBe(404);

    const crossPay = await payInvoiceDemo(cedarOwner, "inv-1002");
    expect(crossPay.ok).toBe(false);
    if (!crossPay.ok) expect(crossPay.status).toBe(404);
  });

  it("scopes activity entries by organisation and client", async () => {
    const { owner, harbourClient, fernClient } = await users();
    const teamFeed = await visibleActivity(owner);
    expect(teamFeed.length).toBeGreaterThanOrEqual(2);

    const harbourFeed = await visibleActivity(harbourClient);
    expect(harbourFeed.every((e) => e.clientId === "client-harbour")).toBe(true);

    const fernFeed = await visibleActivity(fernClient);
    expect(fernFeed.every((e) => e.clientId === "client-fern")).toBe(true);
  });
});

describe("approval flow", () => {
  it("runs draft to in review to approved with the right people", async () => {
    const { member, harbourClient, owner } = await users();
    const sent = await transitionDeliverable(
      member,
      "del-forms-spec",
      "in_review",
    );
    expect(sent.ok).toBe(true);

    const approved = await transitionDeliverable(
      harbourClient,
      "del-forms-spec",
      "approved",
    );
    expect(approved.ok).toBe(true);
    if (approved.ok) expect(approved.value.status).toBe("approved");

    const actions = (await visibleActivity(owner)).map((a) => a.action);
    expect(actions).toContain("deliverable.in_review");
    expect(actions).toContain("deliverable.approved");
  });

  it("rejects approval by the wrong client and by the team", async () => {
    const { member, fernClient } = await users();
    const wrongClient = await transitionDeliverable(
      fernClient,
      "del-homepage",
      "approved",
    );
    expect(wrongClient.ok).toBe(false);
    if (!wrongClient.ok) expect(wrongClient.status).toBe(404);

    const team = await transitionDeliverable(member, "del-homepage", "approved");
    expect(team.ok).toBe(false);
    if (!team.ok) expect(team.status).toBe(403);
  });

  it("rejects skipping steps in the flow", async () => {
    const { harbourClient } = await users();
    const skip = await transitionDeliverable(
      harbourClient,
      "del-forms-spec",
      "approved",
    );
    expect(skip.ok).toBe(false);
  });
});

describe("comments", () => {
  it("lets project members comment and blocks other clients", async () => {
    const { harbourClient, fernClient } = await users();
    const ok = await addComment(harbourClient, {
      projectId: "project-website",
      body: "Looks good, one small tweak on the header.",
    });
    expect(ok.ok).toBe(true);

    const blocked = await addComment(fernClient, {
      projectId: "project-website",
      body: "I shouldn't be able to post here.",
    });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.status).toBe(404);
  });

  it("rejects a deliverable that belongs to another project", async () => {
    const { harbourClient } = await users();
    const result = await addComment(harbourClient, {
      projectId: "project-website",
      deliverableId: "del-logo",
      body: "Wrong project.",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
  });
});

describe("projects and plan limits", () => {
  it("blocks new projects at the free limit, then allows them after upgrade", async () => {
    const { owner } = await users();
    const blocked = await createProject(owner, {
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

    expect((await upgradePlanDemo(owner)).ok).toBe(true);
    const created = await createProject(owner, {
      name: "Spring booking page",
      clientId: "client-harbour",
      summary: "Short project.",
      dueDate: "2027-03-01",
    });
    expect(created.ok).toBe(true);
  });

  it("stops clients creating projects and members changing the plan", async () => {
    const { member, harbourClient } = await users();
    const byClient = await createProject(harbourClient, {
      name: "Client made project",
      clientId: "client-harbour",
      summary: "",
      dueDate: "2027-03-01",
    });
    expect(byClient.ok).toBe(false);

    const upgrade = await upgradePlanDemo(member);
    expect(upgrade.ok).toBe(false);
    if (!upgrade.ok) expect(upgrade.status).toBe(403);
  });
});

describe("demo payment and the payment gate", () => {
  it("unlocks final files once the invoice is paid", async () => {
    const { harbourClient } = await users();
    const detail = await getProjectDetail(harbourClient, "project-website");
    expect(detail).not.toBeNull();
    if (!detail) return;
    const deliverable = detail.deliverables.find(
      (d) => d.id === "del-brand-pack",
    )!;
    const invoice = detail.invoices.find((i) => i.id === "inv-1002")!;

    expect(
      canDownload(harbourClient, detail.project, deliverable, invoice),
    ).toBe(false);

    const paid = await payInvoiceDemo(harbourClient, "inv-1002");
    expect(paid.ok).toBe(true);
    if (paid.ok) {
      expect(
        canDownload(harbourClient, detail.project, deliverable, paid.value),
      ).toBe(true);
    }
    const feed = await visibleActivity(harbourClient);
    expect(feed[0].action).toBe("invoice.paid");
  });

  it("won't let one client pay another client's invoice", async () => {
    const { fernClient } = await users();
    const result = await payInvoiceDemo(fernClient, "inv-1002");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(404);
  });

  it("rejects paying an invoice twice", async () => {
    const { fernClient } = await users();
    const result = await payInvoiceDemo(fernClient, "inv-1001");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(400);
  });
});

describe("real workspace creation flows", () => {
  it("lets a fresh owner add clients and projects up to the free caps, then upgrade", async () => {
    const signup = await signupOwner({
      name: "QA Owner",
      organisationName: "QA Test Studio",
      email: "qa-owner@teststudio.dev",
      password: "qa-password-123",
    });
    expect(signup.ok).toBe(true);
    if (!signup.ok) return;
    const owner = signup.value.user;

    const alpha = await createClient(owner, {
      name: "Alpha Corp",
      contactName: "Alpha Contact",
      contactEmail: "alpha@example.com",
    });
    const beta = await createClient(owner, {
      name: "Beta Studio",
      contactName: "Beta Contact",
      contactEmail: "beta@example.com",
    });
    expect(alpha.ok && beta.ok).toBe(true);
    const thirdClient = await createClient(owner, {
      name: "Gamma Ltd",
      contactName: "Gamma Contact",
      contactEmail: "gamma@example.com",
    });
    expect(thirdClient.ok).toBe(false);
    if (!alpha.ok || !beta.ok) return;

    for (const name of ["Project One", "Project Two", "Project Three"]) {
      const created = await createProject(owner, {
        name,
        clientId: alpha.value.id,
        summary: "",
        dueDate: "2027-03-01",
      });
      expect(created.ok).toBe(true);
    }
    const fourth = await createProject(owner, {
      name: "Project Four",
      clientId: beta.value.id,
      summary: "",
      dueDate: "2027-03-01",
    });
    expect(fourth.ok).toBe(false);

    const upgrade = await upgradePlanDemo(owner);
    expect(upgrade.ok).toBe(true);
    const fourthAfterUpgrade = await createProject(owner, {
      name: "Project Four",
      clientId: beta.value.id,
      summary: "",
      dueDate: "2027-03-01",
    });
    expect(fourthAfterUpgrade.ok).toBe(true);
  });

  it("raises invoices and final deliverables, and gates the real file bytes", async () => {
    const { owner, harbourClient } = await users();
    const invoice = await createInvoice(owner, "project-website", {
      description: "Final handover",
      amountCents: 50000,
      currency: "GBP",
      dueDate: "2027-01-15",
    });
    expect(invoice.ok).toBe(true);
    if (!invoice.ok) return;
    expect(invoice.value.number).toMatch(/^INV-\d+$/);

    const unlinkedFinal = await createDeliverable(owner, "project-website", {
      title: "Final archive",
      description: "",
      isFinal: true,
    });
    expect(unlinkedFinal.ok).toBe(false);

    const deliverable = await createDeliverable(owner, "project-website", {
      title: "Final archive",
      description: "Everything, zipped.",
      isFinal: true,
      invoiceId: invoice.value.id,
      file: {
        fileName: "final.txt",
        mimeType: "text/plain",
        data: Buffer.from("real file contents", "utf8"),
      },
    });
    expect(deliverable.ok).toBe(true);
    if (!deliverable.ok) return;
    const fileId = deliverable.value.files[0].id;

    const locked = await getFileForDownload(harbourClient, fileId);
    expect(locked.ok).toBe(false);
    if (!locked.ok) expect(locked.status).toBe(403);

    const paid = await payInvoiceDemo(harbourClient, invoice.value.id);
    expect(paid.ok).toBe(true);

    const unlocked = await getFileForDownload(harbourClient, fileId);
    expect(unlocked.ok).toBe(true);
    if (unlocked.ok) {
      expect(unlocked.data.toString("utf8")).toBe("real file contents");
      expect(unlocked.fileName).toBe("final.txt");
    }
  });

  it("adds milestones and only lets the team toggle them", async () => {
    const { owner, harbourClient } = await users();
    const created = await createMilestone(owner, "project-website", {
      title: "Client training",
      dueDate: "2027-01-12",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const byClient = await setMilestoneDone(harbourClient, created.value.id, true);
    expect(byClient.ok).toBe(false);

    const done = await setMilestoneDone(owner, created.value.id, true);
    expect(done.ok).toBe(true);
    if (done.ok) expect(done.value.done).toBe(true);
  });

  it("persists tasks and scopes them away from other clients", async () => {
    const { owner, harbourClient, fernClient } = await users();
    const created = await createTask(owner, {
      title: "Fern label proof",
      tag: "Design",
      priority: "high",
      dueDate: "2027-01-05",
      projectId: "project-brand",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(
      (await listTasks(harbourClient)).some((t) => t.id === created.value.id),
    ).toBe(false);
    expect(
      (await listTasks(fernClient)).some((t) => t.id === created.value.id),
    ).toBe(true);

    const moved = await updateTask(owner, created.value.id, {
      status: "done",
      progress: 100,
    });
    expect(moved.ok).toBe(true);
    if (moved.ok) {
      expect(moved.value.status).toBe("done");
      expect(moved.value.completedAt).toBeTruthy();
    }
  });

  it("persists the time tracker and user settings", async () => {
    const { owner } = await users();
    const started = await setTimeTracker(owner, "start");
    expect(started.ok).toBe(true);
    if (started.ok) expect(started.value.runningSince).toBeTruthy();

    const paused = await setTimeTracker(owner, "pause");
    expect(paused.ok).toBe(true);
    if (paused.ok) expect(paused.value.runningSince).toBeNull();

    const stopped = await setTimeTracker(owner, "stop");
    expect(stopped.ok).toBe(true);
    const after = await getTimeTracker(owner);
    expect(after.accumulatedSeconds).toBe(0);
    expect(after.runningSince).toBeNull();

    const saved = await updateUserSettings(owner, {
      bio: "Building client portals.",
      timezone: "Asia/Karachi",
      accent: "#0f766e",
      weekStart: 1,
      notifications: [true, false, true, false, true],
    });
    expect(saved.ok).toBe(true);
    const settings = await getUserSettings(owner);
    expect(settings.bio).toBe("Building client portals.");
    expect(settings.timezone).toBe("Asia/Karachi");
    expect(settings.notifications).toEqual([true, false, true, false, true]);

    const clash = await updateUserSettings(owner, {
      email: "member@demo.milestone.app",
    });
    expect(clash.ok).toBe(false);
  });

  it("versions uploaded files and hides them from other workspaces", async () => {
    const { owner } = await users();
    const deliverable = await createDeliverable(owner, "project-website", {
      title: "Draft pack",
      description: "",
      isFinal: false,
      file: {
        fileName: "draft-v1.txt",
        mimeType: "text/plain",
        data: Buffer.from("v1", "utf8"),
      },
    });
    expect(deliverable.ok).toBe(true);
    if (!deliverable.ok) return;

    const updated = await addDeliverableFile(owner, deliverable.value.id, {
      fileName: "draft-v2.txt",
      mimeType: "text/plain",
      data: Buffer.from("v2", "utf8"),
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.value.files[0].version).toBe(2);
      expect(updated.value.files[0].fileName).toBe("draft-v2.txt");
    }

    const other = await signupOwner({
      name: "Other Owner",
      organisationName: "Other Studio",
      email: "other@teststudio.dev",
      password: "other-password-123",
    });
    expect(other.ok).toBe(true);
    if (!other.ok || !updated.ok) return;
    const hidden = await getFileForDownload(
      other.value.user,
      updated.value.files[0].id,
    );
    expect(hidden.ok).toBe(false);
    if (!hidden.ok) expect(hidden.status).toBe(404);
  });
});
