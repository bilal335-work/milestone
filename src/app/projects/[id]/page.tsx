import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Lock,
  Unlock,
} from "lucide-react";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import DeliverableActions from "@/components/DeliverableActions";
import CommentForm from "@/components/CommentForm";
import MilestoneTrack from "@/components/MilestoneTrack";
import {
  MilestoneDoneButton,
  NewDeliverableForm,
  NewInvoiceForm,
  NewMilestoneForm,
  UploadFileForm,
} from "@/components/ProjectForms";
import { PortalStatusChip } from "@/components/PortalUI";
import { FERNLY_TINTS } from "@/lib/fernly";
import {
  FernlyAvatar,
  FernlyCard,
  FernlyEmpty,
  FernlyPageHeader,
  FernlySectionTitle,
} from "@/components/ui/fernly-shared";
import { currentUser } from "@/lib/auth";
import {
  allowedTransitions,
  canDownload,
  formatMoney,
  isTeam,
} from "@/lib/domain";
import { getProjectDetail, getUserSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

function tintFor(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return FERNLY_TINTS[sum % FERNLY_TINTS.length];
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const [detail, settings] = await Promise.all([
    getProjectDetail(user, id),
    getUserSettings(user),
  ]);
  if (!detail) notFound();

  const { project, client, milestones, deliverables, comments, invoices } =
    detail;
  const team = isTeam(user);
  const doneMilestones = milestones.filter((m) => m.done).length;

  return (
    <Shell user={user}>
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 px-1 text-[13px] text-muted-foreground sm:px-0">
        <Link
          href="/projects"
          className="fy-focus inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 font-medium text-foreground no-underline shadow-[var(--fy-shadow)] transition-colors hover:bg-[var(--fy-soft)] hover:text-[var(--fy-text)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Projects
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-foreground">
          {project.name}
        </span>
      </nav>

      <FernlyPageHeader
        title={project.name}
        sub={project.summary || "Project overview, milestones, deliverables, and comments."}
      >
        <MilestoneTrack items={milestones} unit="milestones" />
      </FernlyPageHeader>

      <div className="flex flex-wrap items-center gap-2 px-1 text-[13px] text-muted-foreground sm:px-0">
        <span className="inline-flex items-center rounded-full bg-card px-3 py-1.5 font-medium text-foreground shadow-[var(--fy-shadow)]">
          {client?.name ?? "Client not set"}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 shadow-[var(--fy-shadow)]">
          <CalendarDays className="h-3.5 w-3.5 text-[var(--fy-text)]" />
          Due <span className="font-mono text-[12.5px] text-foreground">{project.dueDate}</span>
        </span>
        <span className="inline-flex items-center rounded-full bg-card px-3 py-1.5 shadow-[var(--fy-shadow)]">
          {doneMilestones} of {milestones.length} milestones done
        </span>
        <span className="inline-flex items-center rounded-full bg-card px-3 py-1.5 shadow-[var(--fy-shadow)]">
          {deliverables.length}{" "}
          {deliverables.length === 1 ? "deliverable" : "deliverables"}
        </span>
      </div>

      {/* Milestones */}
      <section className="flex flex-col gap-3">
        <FernlySectionTitle count={milestones.length}>
          Milestones
        </FernlySectionTitle>

        {milestones.length === 0 ? (
          <FernlyEmpty>
            No milestones on this project yet. Milestones and due dates will be
            listed here once added.
          </FernlyEmpty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {milestones.map((m, index) => {
              const current =
                !m.done && milestones.slice(0, index).every((x) => x.done);
              return (
                <FernlyCard
                  key={m.id}
                  className={`flex flex-col justify-between gap-3 ${
                    current ? "ring-2 ring-[var(--fy-700)]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full ${
                          m.done
                            ? "bg-[var(--fy-700)] text-[#f2f8f4]"
                            : current
                              ? "bg-[var(--fy-soft)] text-[var(--fy-text)] ring-2 ring-[var(--fy-600)]"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {m.done ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        ) : (
                          <span className="text-[11px] font-semibold">
                            {index + 1}
                          </span>
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold leading-snug text-foreground">
                          {m.title}
                        </p>
                        <p className="mt-1 text-[12.5px] text-muted-foreground">
                          Due <span className="font-mono">{m.dueDate}</span>
                        </p>
                      </div>
                    </div>

                    <PortalStatusChip
                      tone={m.done ? "success" : current ? "info" : "neutral"}
                    >
                      {m.done ? "Done" : current ? "Current" : "To do"}
                    </PortalStatusChip>
                  </div>

                  {team ? (
                    <div className="flex justify-end border-t border-border pt-3">
                      <MilestoneDoneButton milestoneId={m.id} done={m.done} />
                    </div>
                  ) : null}
                </FernlyCard>
              );
            })}
          </div>
        )}

        {team ? <NewMilestoneForm projectId={project.id} /> : null}
      </section>

      {/* Deliverables */}
      <section className="flex flex-col gap-3">
        <FernlySectionTitle count={deliverables.length}>
          Deliverables
        </FernlySectionTitle>

        {deliverables.length === 0 ? (
          <FernlyEmpty>
            Nothing delivered yet. Files and approvals will show up here.
          </FernlyEmpty>
        ) : (
          <div className="grid gap-4">
            {deliverables.map((d) => {
              const invoice = invoices.find((i) => i.id === d.invoiceId);
              const downloadable = canDownload(user, project, d, invoice);
              const latestVersion = d.files.reduce(
                (max, file) => Math.max(max, file.version),
                0,
              );
              const transitions = allowedTransitions(user, project, d);
              return (
                <FernlyCard key={d.id} className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
                        {d.title}
                      </h3>
                      {d.description ? (
                        <p className="mt-1 max-w-[68ch] text-[13.5px] leading-relaxed text-muted-foreground">
                          {d.description}
                        </p>
                      ) : null}
                    </div>
                    <StatusBadge status={d.status} />
                  </div>

                  {d.files.length === 0 ? (
                    <p className="rounded-2xl bg-muted px-4 py-3 text-[13.5px] text-muted-foreground">
                      No files uploaded yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-border">
                      <table className="w-full min-w-[460px] border-collapse text-left text-[13.5px]">
                        <thead className="bg-muted text-[11.5px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                          <tr>
                            <th className="px-4 py-2.5">File</th>
                            <th className="px-4 py-2.5">Version</th>
                            <th className="px-4 py-2.5 text-right">Size</th>
                            <th className="px-4 py-2.5">Access</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border bg-card">
                          {d.files.map((f) => (
                            <tr
                              key={f.id}
                              className={
                                f.version < latestVersion ? "opacity-60" : ""
                              }
                            >
                              <td className="px-4 py-3 font-mono text-[12.5px] text-foreground">
                                {f.fileName}
                              </td>
                              <td className="px-4 py-3 font-mono text-[12.5px] text-muted-foreground">
                                v{f.version}
                              </td>
                              <td className="px-4 py-3 text-right font-mono text-[12.5px] text-muted-foreground">
                                {f.sizeKb < 1024
                                  ? `${f.sizeKb} KB`
                                  : `${Math.round(f.sizeKb / 102.4) / 10} MB`}
                              </td>
                              <td className="px-4 py-3">
                                {downloadable ? (
                                  <a
                                    className="fy-focus inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--fy-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--fy-text)] no-underline hover:bg-[color-mix(in_srgb,var(--fy-700)_20%,var(--card))]"
                                    href={`/api/files/${f.id}/download`}
                                  >
                                    <Unlock className="h-3.5 w-3.5" />
                                    Download
                                  </a>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--fy-amber-bg)] px-3 py-1 text-[12px] font-semibold text-[var(--fy-amber)]">
                                    <Lock className="h-3.5 w-3.5" />
                                    Locked until {invoice?.number ?? "the invoice"} is paid
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {d.isFinal && invoice && (
                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[13.5px] ${
                        !downloadable
                          ? "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]"
                          : invoice.status === "paid"
                            ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-medium">
                        {!downloadable ||
                        (team && invoice.status !== "paid") ? (
                          <Lock className="h-4 w-4 flex-none" />
                        ) : (
                          <Unlock className="h-4 w-4 flex-none" />
                        )}
                        <span>
                          {!downloadable
                            ? `Final files locked until ${invoice.number} (${formatMoney(invoice.amountCents, invoice.currency)}) is paid.`
                            : invoice.status === "paid"
                              ? `Final files unlocked (${invoice.number} paid, ${formatMoney(invoice.amountCents, invoice.currency)}).`
                              : `For the client, final files are linked to ${invoice.number} (${formatMoney(invoice.amountCents, invoice.currency)}), currently ${invoice.status}.`}
                        </span>
                      </span>
                      {!downloadable && (
                        <Link
                          href="/invoices"
                          className="font-semibold underline underline-offset-[3px]"
                        >
                          Go to invoices
                        </Link>
                      )}
                    </div>
                  )}

                  {transitions.length > 0 ? (
                    <DeliverableActions
                      deliverableId={d.id}
                      transitions={transitions}
                    />
                  ) : null}

                  {team ? <UploadFileForm deliverableId={d.id} /> : null}

                  <div className="border-t border-border pt-4">
                    <CommentForm projectId={project.id} deliverableId={d.id} />
                  </div>
                </FernlyCard>
              );
            })}
          </div>
        )}

        {team ? (
          <div className="grid gap-3">
            <NewDeliverableForm projectId={project.id} invoices={invoices} />
            <NewInvoiceForm projectId={project.id} />
          </div>
        ) : null}
      </section>

      {/* Comments */}
      <section className="flex flex-col gap-3">
        <FernlySectionTitle count={comments.length}>Comments</FernlySectionTitle>

        {comments.length === 0 ? (
          <FernlyEmpty>No comments yet. Start the conversation below.</FernlyEmpty>
        ) : (
          <FernlyCard className="p-2 sm:p-3">
            <ul className="divide-y divide-border">
              {comments.map((c) => (
                <li key={c.id} className="flex items-start gap-3 px-2 py-3.5 sm:px-3">
                  <FernlyAvatar
                    name={c.authorName}
                    tint={tintFor(c.authorName)}
                    size={38}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-[14px] font-semibold text-foreground">
                        {c.authorName}
                      </span>
                      <span className="font-mono text-[12px] text-muted-foreground">
                        {new Date(c.createdAt).toLocaleString("en-GB", {
                          timeZone: settings.timezone,
                        })}
                      </span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-[14px] leading-relaxed text-foreground/90">
                      {c.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </FernlyCard>
        )}

        <FernlyCard>
          <CommentForm projectId={project.id} />
        </FernlyCard>
      </section>
    </Shell>
  );
}
