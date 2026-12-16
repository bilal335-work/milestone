import Link from "next/link";
import { BrandMark, LockIcon } from "@/components/Icons";
import { PLANS } from "@/lib/domain";

const MILESTONES = [
  { name: "Design sign-off", date: "18 Dec 2026", state: "Done" },
  { name: "Build and content load", date: "8 Jan 2027", state: "Current" },
  { name: "Launch", date: "20 Jan 2027", state: "To do" },
] as const;

export default function Home() {
  return (
    <div>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="landing-header">
        <nav className="landing-nav" aria-label="Primary">
          <Link href="/" className="landing-brand">
            <span className="landing-brand-mark">
              <BrandMark size={20} />
            </span>
            <span>Milestone</span>
          </Link>
          <div className="landing-nav-actions">
            <div className="landing-nav-links">
              <a className="landing-nav-link" href="#how-it-works">
                How it works
              </a>
              <a className="landing-nav-link" href="#plans">
                Plans
              </a>
            </div>
            <Link href="/login" className="btn secondary">
              Sign in
            </Link>
            <Link href="/signup" className="btn">
              Create workspace
            </Link>
          </div>
        </nav>
      </header>

      <main className="landing-main" id="main">
        <section className="hero-grid">
          <div className="hero-copy">
            <p className="hero-eyebrow">For freelancers and small studios</p>
            <h1 className="hero-title">
              The client signs off here. Files unlock when paid.
            </h1>
            <p className="sub hero-sub">
              Client work gets lost in email threads and chat messages.
              Milestone keeps each project in one place: milestones, files
              for review, comments, approvals and the invoice that releases
              the final files.
            </p>
            <div className="actions">
              <Link className="btn" href="/signup">
                Create workspace
              </Link>
              <Link className="btn secondary" href="/login">
                Try the demo
              </Link>
            </div>
            <p className="hero-demo-note">
              The demo workspace is fictional. Payments in the demo do not
              move real money.
            </p>
          </div>

          <aside
            className="approval-artefact"
            aria-label="Example approval page from the fictional demo workspace"
          >
            <div className="artefact-head">
              <div>
                <div className="row-title artefact-title">
                  Harbour Dental website rebuild
                </div>
                <div className="meta">Priya Shah · Fernwood Studio demo</div>
              </div>
              <span className="status in_review">
                <span className="status-dot" aria-hidden="true" />
                In review
              </span>
            </div>

            <div className="artefact-milestones">
              {MILESTONES.map((milestone) => (
                <div
                  key={milestone.name}
                  className={`artefact-milestone ${milestone.state === "Current" ? "current" : ""}`}
                >
                  <span className="milestone-dot" aria-hidden="true" />
                  <div>
                    <div className="artefact-milestone-name">
                      {milestone.name}
                    </div>
                    <div className="meta">
                      {milestone.state} · {milestone.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="artefact-rows">
              <div className="artefact-row">
                <div>
                  <div className="row-title">Homepage design</div>
                  <div className="meta mono">
                    homepage-design-v2.pdf · 1.8 MB
                  </div>
                </div>
                <span className="status in_review">
                  <span className="status-dot" aria-hidden="true" />
                  In review
                </span>
              </div>
              <div className="artefact-row">
                <div>
                  <div className="row-title">Final website files</div>
                  <div className="meta mono">
                    harbour-dental-site-final.zip · 9.0 MB
                  </div>
                  <div className="gate-note">
                    <LockIcon size={14} />
                    <span>
                      Locked until <span className="mono">INV-1002</span> is
                      paid
                    </span>
                  </div>
                </div>
                <span className="status approved">
                  <span className="status-dot" aria-hidden="true" />
                  Approved
                </span>
              </div>
            </div>

            <div className="artefact-footer">
              <span>
                Linked invoice <span className="mono">INV-1002</span>, due{" "}
                <span className="mono">28 Dec 2026</span>
              </span>
              <span className="artefact-amount">£1,800.00</span>
            </div>
          </aside>
        </section>

        <section className="landing-section" id="how-it-works">
          <h2 className="section-heading">How a project runs</h2>
          <div className="how-grid">
            <div className="how-item">
              <h3>Set up the project</h3>
              <p>
                Add the client, milestones and deliverables. Invite the
                client and they see their project, nothing else.
              </p>
            </div>
            <div className="how-item">
              <h3>Client reviews</h3>
              <p>
                Send a version for review. They comment, ask for changes or
                approve, and the decision stays on record with a date.
              </p>
            </div>
            <div className="how-item">
              <h3>Paid, then unlocked</h3>
              <p>
                Final files unlock on their own once the linked invoice is
                paid. No chasing, and no sending the zip early and hoping.
              </p>
            </div>
          </div>
          <p className="landing-note">
            Clients only see their own work, checked on the server. Every
            version, comment and approval stays with the project.
          </p>
        </section>

        <section className="landing-section" id="plans">
          <h2 className="section-heading">Plans</h2>
          <div className="plan-rows">
            <div className="plan-row">
              <div className="plan-name">{PLANS.free.name}</div>
              <div className="plan-price">{PLANS.free.priceLabel}</div>
              <p>
                {PLANS.free.maxProjects} projects, {PLANS.free.maxClients}{" "}
                clients, approvals and comments.
              </p>
            </div>
            <div className="plan-row">
              <div className="plan-name">{PLANS.pro.name}</div>
              <div className="plan-price">{PLANS.pro.priceLabel}</div>
              <p>
                {PLANS.pro.maxProjects} projects, {PLANS.pro.maxClients}{" "}
                clients, payment gated files and the audit log.
              </p>
            </div>
          </div>
          <p className="meta landing-note">
            Demo accounts use fictional data. Payments and plan upgrades are
            simulated and do not move real money.
          </p>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span className="landing-brand">
            <span className="landing-brand-mark">
              <BrandMark size={18} />
            </span>
            <span>Milestone</span>
          </span>
          <span>
            Client delivery portal for small studios.{" "}
            <Link href="/login">Try the fictional demo workspace</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
