import Link from "next/link";
import { PLANS } from "@/lib/domain";

export default function Home() {
  return (
    <main className="hero">
      <p className="meta">Milestone</p>
      <h1>Client work, approvals and final files in one place.</h1>
      <p className="sub">
        Small agencies and freelancers lose track of client work in email
        threads and chat messages. Milestone gives every project a home:
        milestones, deliverables, comments, approvals and invoices, with
        final files that unlock when the invoice is paid.
      </p>
      <div className="actions">
        <Link className="btn" href="/login">Try the demo</Link>
        <Link className="btn secondary" href="/login">Client demo login</Link>
      </div>

      <h2>How it works</h2>
      <div className="grid">
        <div className="card">
          <div className="row-title">1. Set up the project</div>
          <p className="meta">Add the client, milestones and deliverables. Clients only ever see their own work.</p>
        </div>
        <div className="card">
          <div className="row-title">2. Review and approve</div>
          <p className="meta">Send work for review. The client comments, asks for changes or approves, and it's all on record.</p>
        </div>
        <div className="card">
          <div className="row-title">3. Get paid, unlock files</div>
          <p className="meta">Final files stay locked until the linked invoice is paid. No awkward chasing, no early release.</p>
        </div>
      </div>

      <h2>Pricing</h2>
      <div className="grid">
        <div className="card">
          <div className="row-title">Free</div>
          <div className="value">{PLANS.free.priceLabel}</div>
          <p className="meta">{PLANS.free.maxProjects} projects, {PLANS.free.maxClients} clients, approvals and comments.</p>
        </div>
        <div className="card">
          <div className="row-title">Pro</div>
          <div className="value">{PLANS.pro.priceLabel}</div>
          <p className="meta">{PLANS.pro.maxProjects} projects, {PLANS.pro.maxClients} clients, payment gated files and audit log.</p>
        </div>
      </div>
      <p className="meta" style={{ marginTop: 24 }}>
        This is a working demo with fictional data. Payments in the demo
        don't move real money.
      </p>
    </main>
  );
}
