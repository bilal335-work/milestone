import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, CalendarDays, Info } from "lucide-react";
import Shell from "@/components/Shell";
import PayInvoiceButton from "@/components/PayInvoiceButton";
import { NewInvoiceForm } from "@/components/ProjectForms";
import { PortalSearchItem, PortalStatusChip } from "@/components/PortalUI";
import {
  FernlyCard,
  FernlyEmpty,
  FernlyPageHeader,
} from "@/components/ui/fernly-shared";
import { currentUser } from "@/lib/auth";
import { formatMoney, isTeam } from "@/lib/domain";
import {
  getUserSettings,
  visibleClients,
  visibleInvoices,
  visibleProjects,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [invoices, projects, clients, settings] = await Promise.all([
    visibleInvoices(user),
    visibleProjects(user),
    visibleClients(user),
    getUserSettings(user),
  ]);

  const team = isTeam(user);
  const openInvoices = invoices.filter((i) => i.status === "open");
  const paidInvoices = invoices.filter((i) => i.status === "paid");
  const currency = invoices[0]?.currency ?? "USD";
  const openTotal = openInvoices.reduce((sum, i) => sum + i.amountCents, 0);
  const paidTotal = paidInvoices.reduce((sum, i) => sum + i.amountCents, 0);

  return (
    <Shell user={user}>
      <FernlyPageHeader
        title="Invoices"
        sub={
          team
            ? "Client invoices. Final files unlock on their own once an invoice is paid."
            : "Your invoices. Paying one unlocks the final files linked to it straight away."
        }
      />

      {invoices.length > 0 && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <article className="fy-hero relative flex flex-col justify-between rounded-[20px] p-5">
            <span className="text-[13.5px] font-medium text-[#d5efe0]">
              Outstanding
            </span>
            <p className="mt-2.5 text-[32px] font-semibold leading-none tracking-[-0.035em]">
              {formatMoney(openTotal, currency)}
            </p>
            <span className="mt-2 text-[12.5px] text-[#b9e6cb]">
              {openInvoices.length} open{" "}
              {openInvoices.length === 1 ? "invoice" : "invoices"}
            </span>
          </article>

          <article className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <span className="text-[13.5px] font-medium text-muted-foreground">
              Paid to date
            </span>
            <p className="mt-2.5 text-[32px] font-semibold leading-none tracking-[-0.035em] text-foreground">
              {formatMoney(paidTotal, currency)}
            </p>
            <span className="mt-2 text-[12.5px] text-[var(--fy-text)]">
              {paidInvoices.length} paid{" "}
              {paidInvoices.length === 1 ? "invoice" : "invoices"}
            </span>
          </article>

          <article className="flex flex-col justify-between rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <span className="text-[13.5px] font-medium text-muted-foreground">
              Total invoices
            </span>
            <p className="mt-2.5 text-[32px] font-semibold leading-none tracking-[-0.035em] text-foreground">
              {invoices.length}
            </p>
            <span className="mt-2 text-[12.5px] text-muted-foreground">
              Linked final files unlock on payment
            </span>
          </article>
        </div>
      )}

      {invoices.length === 0 ? (
        <FernlyEmpty>
          {team
            ? "No invoices yet. Invoices appear here once raised for a project, and final files unlock when paid."
            : "No invoices yet. Your invoices will appear here, and paying unlocks final files."}
        </FernlyEmpty>
      ) : (
        <div className="grid gap-3.5">
          {invoices.map((invoice) => {
            const project = projects.find((p) => p.id === invoice.projectId);
            const client = clients.find((c) => c.id === invoice.clientId);
            const statusLabel =
              invoice.status === "paid"
                ? "Paid"
                : invoice.status === "void"
                  ? "Void"
                  : "Open";
            const statusTone =
              invoice.status === "paid"
                ? "success"
                : invoice.status === "void"
                  ? "danger"
                  : "warning";

            return (
              <PortalSearchItem
                key={invoice.id}
                haystack={`${invoice.description} ${invoice.number} ${client?.name ?? ""} ${project?.name ?? ""} ${statusLabel}`}
              >
                <FernlyCard className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="text-[16.5px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
                        {invoice.description}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                        <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[12px] font-medium text-foreground">
                          {invoice.number}
                        </span>
                        <span>{client?.name ?? "Not set"}</span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Due{" "}
                          <span className="font-mono text-[12.5px]">
                            {invoice.dueDate}
                          </span>
                        </span>
                        {project && (
                          <Link
                            href={`/projects/${project.id}`}
                            className="fy-focus inline-flex items-center gap-1 rounded-md font-medium text-[var(--fy-text)] underline decoration-[color-mix(in_srgb,var(--fy-600)_45%,transparent)] underline-offset-[3px]"
                          >
                            {project.name}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1.5">
                      <div className="text-[22px] font-semibold leading-none tracking-[-0.03em] text-foreground">
                        {formatMoney(invoice.amountCents, invoice.currency)}
                      </div>
                      <PortalStatusChip tone={statusTone}>
                        {statusLabel}
                      </PortalStatusChip>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-border pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-[13px] text-muted-foreground">
                      {invoice.status === "open"
                        ? "Final files unlock automatically once paid."
                        : invoice.status === "paid"
                          ? `Payment recorded${invoice.paidAt ? ` on ${new Date(invoice.paidAt).toLocaleString("en-GB", { timeZone: settings.timezone })}` : ""}. Linked final files are unlocked.`
                          : "This invoice was voided."}
                    </span>
                    {invoice.status === "open" && (
                      <PayInvoiceButton invoiceId={invoice.id} />
                    )}
                  </div>
                </FernlyCard>
              </PortalSearchItem>
            );
          })}
        </div>
      )}

      {team && projects.length > 0 && <NewInvoiceForm projects={projects} />}
      {team && projects.length === 0 && (
        <FernlyEmpty>
          Add a client and a project first, then you can raise invoices here.
        </FernlyEmpty>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl bg-card/80 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground shadow-[var(--fy-shadow)]">
        <Info className="mt-0.5 h-4 w-4 flex-none text-[var(--fy-text)]" />
        <p>
          Demo payments do not take a card and do not move money. The production
          version uses Stripe Checkout, with invoice status set by verified
          webhooks.
        </p>
      </div>
    </Shell>
  );
}
