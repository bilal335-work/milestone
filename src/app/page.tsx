import Link from "next/link";
import { BrandMark, LockIcon } from "@/components/Icons";
import MagneticHeadline from "@/components/MagneticHeadline";
import { PLANS } from "@/lib/domain";

export default function Home() {
  return (
    <div>
      <header className="landing-header">
        <nav className="landing-nav" aria-label="Primary">
          <Link href="/" className="landing-brand">
            <span className="landing-brand-mark">
              <BrandMark size={20} />
            </span>
            <span>Milestone</span>
          </Link>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Link href="/login" className="btn secondary">
              Sign in
            </Link>
            <Link href="/signup" className="btn">
              Create workspace
            </Link>
          </div>
        </nav>
      </header>

      <main className="landing-main">
        <section className="hero-split">
          <div>
            <div className="hero-kicker">
              <span className="hero-kicker-dot" aria-hidden="true" />
              <span>Client delivery portal for small studios</span>
            </div>
            <MagneticHeadline text="Client work, approvals and final files in one place." />
            <p className="sub">
              Small agencies and freelancers lose track of client work in email
              threads and chat messages. Milestone gives every project a home:
              milestones, deliverables, comments, approvals and invoices, with
              final files that unlock when the invoice is paid.
            </p>
            <div className="actions">
              <Link className="btn" href="/signup">
                Create workspace
              </Link>
              <Link className="btn secondary" href="/login">
                Try the demo
              </Link>
            </div>
          </div>

          <aside className="specimen" aria-label="Example delivery and invoice document">
            <div className="specimen-top-bar">
              <span>DOC / HD-2027-01</span>
              <span className="specimen-stamp">GATE: LOCKED</span>
            </div>

            <div className="specimen-head">
              <div>
                <div className="specimen-title">Harbour Dental website rebuild</div>
                <div className="meta">
                  Fernwood Studio <span className="sep">/</span>{" "}
                  <span className="mono">due 2027-01-20</span>
                </div>
              </div>
              <div className="ms-track" aria-label="1 of 3 milestones complete">
                <div className="ms-segments" aria-hidden="true">
                  <span className="ms-seg done" />
                  <span className="ms-seg" />
                  <span className="ms-seg" />
                </div>
                <span className="ms-label">1/3</span>
              </div>
            </div>

            <div className="specimen-ledger-head">
              <span>Deliverable &amp; file</span>
              <span>Status</span>
            </div>

            <div className="specimen-item">
              <div className="specimen-meta">
                <div>
                  <div className="row-title">01. Homepage design</div>
                  <div className="meta mono">homepage-design-v2.pdf · 1.8 MB</div>
                </div>
                <span className="badge in_review">
                  <span className="badge-dot" aria-hidden="true" />
                  In review
                </span>
              </div>
            </div>

            <div className="specimen-item">
              <div className="specimen-meta">
                <div>
                  <div className="row-title">02. Final website files</div>
                  <div className="meta mono">harbour-dental-site-final.zip · 9.0 MB</div>
                </div>
                <span className="badge approved">
                  <span className="badge-dot" aria-hidden="true" />
                  Approved
                </span>
              </div>
              <div className="specimen-gate">
                <LockIcon size={14} />
                <span>
                  Locked until <span className="mono">INV-1002</span> is paid
                </span>
              </div>
            </div>

            <div className="specimen-footer">
              <span>
                LINKED INVOICE <span style={{ color: "var(--ink)", fontWeight: 500 }}>INV-1002</span>
              </span>
              <span style={{ color: "var(--ink)", fontWeight: 500 }}>
                £1,800.00
              </span>
            </div>
          </aside>
        </section>

        <section className="ledger-strip" aria-label="Portal structure">
          <div className="ledger-strip-cell">
            <div className="ledger-strip-key">Scope</div>
            <div className="ledger-strip-val">Server-enforced client isolation</div>
          </div>
          <div className="ledger-strip-cell">
            <div className="ledger-strip-key">Record</div>
            <div className="ledger-strip-val">Versioned files and approval trail</div>
          </div>
          <div className="ledger-strip-cell">
            <div className="ledger-strip-key">Release</div>
            <div className="ledger-strip-val">Final archives gated by invoice status</div>
          </div>
        </section>

        <section className="landing-section">
          <h2 className="section-heading">How it works</h2>
          <div className="index-list">
            <div className="index-row">
              <div className="index-num">01</div>
              <div className="index-title">Set up the project</div>
              <p className="index-copy">
                Add the client, milestones and deliverables. Client accounts
                only ever see their own work, checked on the server.
              </p>
            </div>
            <div className="index-row">
              <div className="index-num">02</div>
              <div className="index-title">Review and approve</div>
              <p className="index-copy">
                Send a version for review. The client comments, asks for changes
                or approves, and every status change stays on record.
              </p>
            </div>
            <div className="index-row">
              <div className="index-num">03</div>
              <div className="index-title">Get paid, unlock files</div>
              <p className="index-copy">
                Final deliverables stay locked until the linked invoice is
                paid. No awkward chasing, no early release.
              </p>
            </div>
          </div>
        </section>

        <section className="landing-section">
          <h2 className="section-heading">Plans</h2>
          <div className="plans-grid">
            <div className="plan-box">
              <div className="plan-name">{PLANS.free.name}</div>
              <div className="plan-price">{PLANS.free.priceLabel}</div>
              <p className="meta">
                {PLANS.free.maxProjects} projects, {PLANS.free.maxClients} clients,
                approvals and comments.
              </p>
            </div>
            <div className="plan-box pro">
              <div className="plan-name">{PLANS.pro.name}</div>
              <div className="plan-price">{PLANS.pro.priceLabel}</div>
              <p className="meta">
                {PLANS.pro.maxProjects} projects, {PLANS.pro.maxClients} clients,
                payment gated files and audit log.
              </p>
            </div>
          </div>
          <p className="meta" style={{ marginTop: 20 }}>
            Demo accounts use fictional data. Payments and plan upgrades are
            simulated and don't move real money.
          </p>
        </section>
      </main>
    </div>
  );
}
