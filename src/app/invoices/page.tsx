import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import PayInvoiceButton from "@/components/PayInvoiceButton";
import { currentUser } from "@/lib/auth";
import { formatMoney, isTeam } from "@/lib/domain";
import { getStore, visibleInvoices } from "@/lib/store";

export default async function InvoicesPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const invoices = visibleInvoices(user);

  return (
    <Shell user={user}>
      <h1>Invoices</h1>
      <p className="sub">
        {isTeam(user)
          ? "Client invoices. Final files unlock on their own once an invoice is paid."
          : "Your invoices. Paying one unlocks the final files linked to it straight away."}
      </p>
      {invoices.length === 0 ? (
        <div className="empty">No invoices yet.</div>
      ) : (
        <div className="list">
          {invoices.map((invoice) => {
            const project = store.projects.find((p) => p.id === invoice.projectId);
            const client = store.clients.find((c) => c.id === invoice.clientId);
            return (
              <div className="row-card" key={invoice.id}>
                <div className="row-head">
                  <div>
                    <div className="row-title">{invoice.number} · {formatMoney(invoice.amountCents, invoice.currency)}</div>
                    <div className="meta">
                      {invoice.description} · {client?.name} · due {invoice.dueDate}
                      {project && <> · <Link href={`/projects/${project.id}`}>{project.name}</Link></>}
                    </div>
                  </div>
                  <span className={`badge ${invoice.status}`}>{invoice.status === "paid" ? "Paid" : "Open"}</span>
                </div>
                {invoice.status === "open" && (
                  <div className="actions">
                    <PayInvoiceButton invoiceId={invoice.id} />
                  </div>
                )}
                {invoice.paidAt && (
                  <p className="meta">Paid {new Date(invoice.paidAt).toLocaleString("en-GB")}.</p>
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
