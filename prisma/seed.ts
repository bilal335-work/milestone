import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/crypto";
import { buildDemoSeedData, DEMO_ORG_ID } from "../src/lib/demo-data";

export async function seedDemoWorkspace(prisma: PrismaClient): Promise<void> {
  const data = buildDemoSeedData();

  const hashedPasswords = await Promise.all(
    data.users.map(async (u) => ({
      id: u.id,
      hash: await hashPassword(u.demoPassword),
    })),
  );
  const hashById = new Map(hashedPasswords.map((item) => [item.id, item.hash]));

  // Reset only the fictional demo workspace so real user workspaces stay intact.
  await prisma.$transaction(async (tx) => {
    await tx.auditEntry.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.comment.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.fileVersion.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.deliverable.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.milestone.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.invoice.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.project.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.invite.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.user.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.client.deleteMany({ where: { organisationId: DEMO_ORG_ID } });
    await tx.organisation.deleteMany({ where: { id: DEMO_ORG_ID } });

    await tx.organisation.create({
      data: {
        id: data.organisation.id,
        name: data.organisation.name,
        plan: data.organisation.plan,
      },
    });

    for (const client of data.clients) {
      await tx.client.create({
        data: {
          id: client.id,
          organisationId: client.organisationId,
          name: client.name,
          contactName: client.contactName,
          contactEmail: client.contactEmail,
        },
      });
    }

    for (const user of data.users) {
      await tx.user.create({
        data: {
          id: user.id,
          organisationId: user.organisationId,
          name: user.name,
          email: user.email,
          passwordHash: hashById.get(user.id)!,
          role: user.role,
          clientId: user.clientId ?? null,
        },
      });
    }

    for (const project of data.projects) {
      await tx.project.create({
        data: {
          id: project.id,
          organisationId: project.organisationId,
          clientId: project.clientId,
          name: project.name,
          summary: project.summary,
          dueDate: project.dueDate,
          createdAt: new Date(project.createdAt),
        },
      });
    }

    for (const ms of data.milestones) {
      await tx.milestone.create({
        data: {
          id: ms.id,
          organisationId: ms.organisationId,
          projectId: ms.projectId,
          title: ms.title,
          dueDate: ms.dueDate,
          done: ms.done,
        },
      });
    }

    for (const invoice of data.invoices) {
      await tx.invoice.create({
        data: {
          id: invoice.id,
          organisationId: invoice.organisationId,
          clientId: invoice.clientId,
          projectId: invoice.projectId,
          number: invoice.number,
          description: invoice.description,
          amountCents: invoice.amountCents,
          currency: invoice.currency,
          status: invoice.status,
          dueDate: invoice.dueDate,
          paidAt: invoice.paidAt ? new Date(invoice.paidAt) : null,
        },
      });
    }

    for (const del of data.deliverables) {
      await tx.deliverable.create({
        data: {
          id: del.id,
          organisationId: del.organisationId,
          projectId: del.projectId,
          milestoneId: del.milestoneId ?? null,
          title: del.title,
          description: del.description,
          status: del.status,
          isFinal: del.isFinal,
          invoiceId: del.invoiceId ?? null,
          updatedAt: new Date(del.updatedAt),
        },
      });

      for (const file of del.files) {
        await tx.fileVersion.create({
          data: {
            id: file.id,
            organisationId: del.organisationId,
            deliverableId: del.id,
            fileName: file.fileName,
            sizeKb: file.sizeKb,
            version: file.version,
            uploadedBy: file.uploadedBy,
            uploadedAt: new Date(file.uploadedAt),
          },
        });
      }
    }

    for (const comment of data.comments) {
      await tx.comment.create({
        data: {
          id: comment.id,
          organisationId: comment.organisationId,
          projectId: comment.projectId,
          deliverableId: comment.deliverableId ?? null,
          authorId: comment.authorId,
          authorName: comment.authorName,
          body: comment.body,
          createdAt: new Date(comment.createdAt),
        },
      });
    }

    for (const entry of data.audit) {
      await tx.auditEntry.create({
        data: {
          id: entry.id,
          organisationId: entry.organisationId,
          clientId: entry.clientId ?? null,
          actorName: entry.actorName,
          action: entry.action,
          detail: entry.detail,
          createdAt: new Date(entry.createdAt),
        },
      });
    }
  });
}

// Run directly via `tsx prisma/seed.ts` or `npx prisma db seed`.
const isMain =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("seed.ts") || process.argv[1].endsWith("seed.js"));

if (isMain) {
  const prisma = new PrismaClient();
  seedDemoWorkspace(prisma)
    .then(() => {
      console.log("Seeded Fernwood Studio (demo) workspace.");
    })
    .catch((error) => {
      console.error("Failed to seed demo workspace:", error);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
