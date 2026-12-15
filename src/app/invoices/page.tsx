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

  return (
    <Shell user={user}>
      <div className="page-head">
        <div>
          <h1>Invoices</h1>
          <p className="sub">
            {isTeam(user)
              ? "Client invoices. Final files unlock on their own once an invoice is paid."
              : "Your invoices. Paying one unlocks the final files linked to it straight away."}
          </p>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="empty">No invoices yet.</div>
      ) : (
        <div className="sheet">
          {invoices.map((invoice) => {
            const project = projects.find((p) => p.id === invoice.projectId);
            const client = clients.find((c) => c.id === invoice.clientId);
            return (
              <div className="sheet-row" key={invoice.id}>
                <div className="invoice-row">
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        flexWrap: "wrap",
                      }}
                    >
                      <span className="invoice-num">{invoice.number}</span>
                      <span className={`badge ${invoice.status}`}>
                        <span className="badge-dot" aria-hidden="true" />
                        {invoice.status === "paid" ? "Paid" : "Open"}
                      </span>
                    </div>
                    <div className="row-title" style={{ marginTop: 6 }}>
                      {invoice.description}
                    </div>
                    <div className="meta-row">
                      <span>{client?.name}</span>
                      <span className="sep">/</span>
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

                  <div style={{ textAlign: "right" }}>
                    <div className="invoice-amount">
                      {formatMoney(invoice.amountCents, invoice.currency)}
                    </div>
                    {invoice.paidAt && (
                      <div className="meta mono" style={{ fontSize: 12 }}>
                        Paid {new Date(invoice.paidAt).toLocaleString("en-GB")}
                      </div>
                    )}
                  </div>
                </div>

                {invoice.status === "open" && (
                  <div className="actions">
                    <PayInvoiceButton invoiceId={invoice.id} />
                  </div>
                )}
              </div>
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
