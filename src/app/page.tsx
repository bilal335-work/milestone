import Link from "next/link";
import { BrandMark, LockIcon } from "@/components/Icons";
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
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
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
            <h1>Client work, approvals and final files in one place.</h1>
            <p className="sub">
              Small agencies and freelancers lose track of client work in email
              threads and chat messages. Milestone gives every project a home:
              milestones, deliverables, comments, approvals and invoices, with
              final files that unlock when the invoice is paid.
            </p>
            <div className="actions">
              <Link className="btn" href="/login">
                Try the demo
              </Link>
              <Link className="btn secondary" href="/signup">
                Create a workspace
              </Link>
            </div>
          </div>

          <aside className="specimen" aria-label="Example project view">
            <div className="specimen-head">
              <div>
                <div className="specimen-title">Harbour Dental website rebuild</div>
                <div className="meta">
                  Fernwood Studio <span className="sep">/</span>{" "}
                  <span className="mono">due 2027-01-20</span>
                </div>
              </div>
              <span className="mono meta" style={{ whiteSpace: "nowrap" }}>1 / 3 done</span>
            </div>

            <div className="specimen-item">
              <div className="specimen-meta">
                <div>
                  <div className="row-title">Homepage design</div>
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
                  <div className="row-title">Final website files</div>
                  <div className="meta mono">harbour-dental-site-final.zip · 9 MB</div>
                </div>
                <span className="badge approved">
                  <span className="badge-dot" aria-hidden="true" />
                  Approved
                </span>
              </div>
              <div className="specimen-gate">
                <LockIcon size={14} />
                <span>
                  Locked until <span className="mono">INV-1002</span> (£1,800.00) is paid
                </span>
              </div>
            </div>
          </aside>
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
          <p className="meta" style={{ marginTop: 22 }}>
            Demo accounts use fictional data. Payments and plan upgrades are
            simulated and don't move real money.
          </p>
        </section>
      </main>
    </div>
  );
}
