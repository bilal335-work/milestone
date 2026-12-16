import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import PayInvoiceButton from "@/components/PayInvoiceButton";
import { currentUser } from "@/lib/auth";
import { formatMoney, isTeam } from "@/lib/domain";
import {
  visibleClients,
  visibleInvoices,
  visibleProjects,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [invoices, projects, clients] = await Promise.all([
    visibleInvoices(user),
    visibleProjects(user),
    visibleClients(user),
  ]);

  const openInvoices = invoices.filter((i) => i.status === "open");
  const paidInvoices = invoices.filter((i) => i.status === "paid");
  const currency = invoices[0]?.currency ?? "GBP";
  const openTotal = openInvoices.reduce((sum, i) => sum + i.amountCents, 0);
  const paidTotal = paidInvoices.reduce((sum, i) => sum + i.amountCents, 0);

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <div className="page-kicker">Billing ledger</div>
          <h1>Invoices</h1>
          <p className="sub">
            {isTeam(user)
              ? "Client invoices. Final files unlock on their own once an invoice is paid."
              : "Your invoices. Paying one unlocks the final files linked to it straight away."}
          </p>
        </div>
      </div>

      {invoices.length > 0 && (
        <div className="stat-strip three" style={{ marginBottom: 22 }}>
          <div className="stat-cell stat-featured">
            <div className="stat-label">Outstanding balance</div>
            <div className="stat-value">
              {formatMoney(openTotal, currency)}
            </div>
            <div className="stat-sub mono">
              {openInvoices.length} open invoice
              {openInvoices.length === 1 ? "" : "s"}
            </div>
          </div>
          <div className="stat-cell">
            <div className="stat-label">Paid to date</div>
            <div className="stat-value">
              {formatMoney(paidTotal, currency)}
            </div>
            <div className="stat-sub mono">
              {paidInvoices.length} settled
            </div>
          </div>
          <div className="stat-cell">
            <div className="stat-label">Total records</div>
            <div className="stat-value">{invoices.length}</div>
            <div className="stat-sub mono">invoice documents</div>
          </div>
        </div>
      )}

      {invoices.length === 0 ? (
        <div className="empty">
          {isTeam(user)
            ? "No invoices yet. Invoices appear here once raised for a project, and final files unlock when paid."
            : "No invoices yet. Your invoices will appear here, and paying unlocks final files."}
        </div>
      ) : (
        <div className="invoice-list">
          {invoices.map((invoice) => {
            const project = projects.find((p) => p.id === invoice.projectId);
            const client = clients.find((c) => c.id === invoice.clientId);
            return (
              <article className="invoice-doc" key={invoice.id}>
                <div className="invoice-doc-head">
                  <div className="invoice-doc-cell">
                    <div className="invoice-doc-cell-key">Invoice</div>
                    <div className="invoice-doc-cell-val">{invoice.number}</div>
                  </div>
                  <div className="invoice-doc-cell">
                    <div className="invoice-doc-cell-key">Client</div>
                    <div className="invoice-doc-cell-val">{client?.name ?? "Not set"}</div>
                  </div>
                  <div className="invoice-doc-cell">
                    <div className="invoice-doc-cell-key">Due</div>
                    <div className="invoice-doc-cell-val">{invoice.dueDate}</div>
                  </div>
                  <div className="invoice-doc-cell">
                    <span className={`badge ${invoice.status}`}>
                      <span className="badge-dot" aria-hidden="true" />
                      {invoice.status === "paid" ? "Paid" : invoice.status === "void" ? "Void" : "Open"}
                    </span>
                  </div>
                </div>

                <div className="invoice-doc-body">
                  <div className="invoice-row">
                    <div>
                      <div className="row-title">{invoice.description}</div>
                      <div className="meta-row">
                        <span className="mono">due {invoice.dueDate}</span>
                        {project && (
                          <>
                            <span className="sep">/</span>
                            <Link href={`/projects/${project.id}`}>
                              {project.name}
                            </Link>
                          </>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="invoice-amount">
                        {formatMoney(invoice.amountCents, invoice.currency)}
                      </div>
                      {invoice.paidAt && (
                        <div
                          className="meta mono num-right"
                          style={{ fontSize: 11.5 }}
                        >
                          Paid {new Date(invoice.paidAt).toLocaleString("en-GB")}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="invoice-doc-foot">
                  <span className="meta mono" style={{ marginTop: 0, fontSize: 12 }}>
                    {invoice.status === "open"
                      ? "Final files unlock automatically once paid"
                      : invoice.status === "paid"
                        ? "Payment recorded, linked final files unlocked"
                        : "Invoice voided"}
                  </span>
                  {invoice.status === "open" && (
                    <PayInvoiceButton invoiceId={invoice.id} />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="meta" style={{ marginTop: 18 }}>
        Demo payments don't take a card and don't move money. The production
        version uses Stripe Checkout, with invoice status set by verified
        webhooks.
      </p>
    </Shell>
  );
}
