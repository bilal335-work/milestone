import Link from "next/link";
import { BrandMark, LockIcon } from "@/components/Icons";
import MagneticHeadline from "@/components/MagneticHeadline";
import { PLANS } from "@/lib/domain";

const STATIONS = [
  { name: "Design sign-off", date: "2026-12-18", state: "done" },
  { name: "Build and content load", date: "2027-01-08", state: "current" },
  { name: "Launch", date: "2027-01-20", state: "todo" },
] as const;

export default function Home() {
  return (
    <div>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="landing-header">
        <nav className="landing-nav" aria-label="Primary">
          <div className="landing-brand-cell">
            <Link href="/" className="landing-brand">
              <span className="landing-brand-mark">
                <BrandMark size={20} />
              </span>
              <span>Milestone</span>
            </Link>
            <span className="landing-nav-tag">Client delivery portal</span>
          </div>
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
          <div className="hero-rail" aria-hidden="true">
            <span className="hero-rail-text">
              Job bag / client delivery / approvals on record
            </span>
          </div>

          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="hero-kicker-dot" aria-hidden="true" />
              <span>For freelancers and small studios</span>
            </div>
            <MagneticHeadline text="The client signs off here. Files unlock when paid." />
            <p className="sub">
              Client work gets lost in email threads and chat messages.
              Milestone keeps each job in one place: milestones, files for
              review, comments, approvals and the invoice that releases the
              final files.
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
              Demo workspace is fictional. Payments in the demo do not move
              real money.
            </p>
          </div>

          <aside
            className="specimen"
            aria-label="Example approval sheet from the fictional demo workspace"
          >
            <div className="specimen-titleblock">
              <div className="specimen-tb-row">
                <div className="specimen-tb-cell">
                  <div className="specimen-tb-key">Project</div>
                  <div className="specimen-tb-val">
                    Harbour Dental website rebuild
                  </div>
                </div>
                <div className="specimen-tb-cell">
                  <div className="specimen-tb-key">Client</div>
                  <div className="specimen-tb-val">Priya Shah</div>
                </div>
              </div>
              <div className="specimen-tb-row three">
                <div className="specimen-tb-cell">
                  <div className="specimen-tb-key">Sheet</div>
                  <div className="specimen-tb-val mono">HD-01</div>
                </div>
                <div className="specimen-tb-cell">
                  <div className="specimen-tb-key">Revision</div>
                  <div className="specimen-tb-val mono">v2</div>
                </div>
                <div className="specimen-tb-cell">
                  <div className="specimen-tb-key">Status</div>
                  <div className="specimen-tb-val">In review</div>
                </div>
              </div>
            </div>

            <div className="specimen-rail-wrap">
              <div className="specimen-rail-label">
                Milestones, 1 of 3 done
              </div>
              <div className="specimen-rail">
                {STATIONS.map((station) => (
                  <div
                    key={station.name}
                    className={`specimen-station ${station.state}`}
                  >
                    <div className="specimen-station-bar" aria-hidden="true">
                      <span className="specimen-station-dot" />
                      <span className="specimen-station-rule" />
                    </div>
                    <div className="specimen-station-name">{station.name}</div>
                    <div className="specimen-station-date">{station.date}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="specimen-ledger-head" aria-hidden="true">
              <span>No.</span>
              <span>Deliverable and file</span>
              <span>Status</span>
            </div>

            <div className="specimen-item">
              <div className="specimen-meta">
                <div className="specimen-num">01</div>
                <div>
                  <div className="row-title">Homepage design</div>
                  <div className="meta mono">
                    homepage-design-v2.pdf · 1.8 MB
                  </div>
                </div>
                <span className="badge in_review">
                  <span className="badge-dot" aria-hidden="true" />
                  In review
                </span>
              </div>
            </div>

            <div className="specimen-item">
              <div className="specimen-meta">
                <div className="specimen-num">02</div>
                <div>
                  <div className="row-title">Final website files</div>
                  <div className="meta mono">
                    harbour-dental-site-final.zip · 9.0 MB
                  </div>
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
              <div className="specimen-footer-cell">
                Studio
                <br />
                Fernwood Studio (demo)
              </div>
              <div className="specimen-footer-cell">
                Linked invoice
                <br />
                INV-1002, due 2026-12-28
              </div>
              <div className="specimen-footer-cell">£1,800.00</div>
            </div>
          </aside>
        </section>

        <section className="ledger-strip" aria-label="What the portal keeps straight">
          <div className="ledger-strip-cell">
            <div className="ledger-strip-key">Scope</div>
            <div className="ledger-strip-val">
              Clients only see their own work, checked on the server
            </div>
          </div>
          <div className="ledger-strip-cell">
            <div className="ledger-strip-key">Record</div>
            <div className="ledger-strip-val">
              Every version, comment and approval stays on the sheet
            </div>
          </div>
          <div className="ledger-strip-cell">
            <div className="ledger-strip-key">Release</div>
            <div className="ledger-strip-val">
              Final files stay locked until the invoice is paid
            </div>
          </div>
        </section>

        <section className="landing-section" id="how-it-works">
          <div className="section-kicker">From brief to paid</div>
          <h2 className="section-heading">How a job runs</h2>
          <div className="prod-line">
            <div className="prod-station">
              <div className="prod-rail-row" aria-hidden="true">
                <span className="prod-tick" />
                <span className="prod-rail" />
                <span className="prod-station-num">01</span>
              </div>
              <div className="prod-station-title">Set up the job</div>
              <p className="prod-station-copy">
                Add the client, milestones and deliverables. Invite the
                client and they see their project, nothing else.
              </p>
            </div>
            <div className="prod-station is-review">
              <div className="prod-rail-row" aria-hidden="true">
                <span className="prod-tick" />
                <span className="prod-rail" />
                <span className="prod-station-num">02</span>
              </div>
              <div className="prod-station-title">Client reviews</div>
              <p className="prod-station-copy">
                Send a version for review. They comment, ask for changes or
                approve, and the decision stays on record with a date.
              </p>
            </div>
            <div className="prod-station is-release">
              <div className="prod-rail-row" aria-hidden="true">
                <span className="prod-tick" />
                <span className="prod-rail" />
                <span className="prod-station-num">03</span>
              </div>
              <div className="prod-station-title">Paid, then unlocked</div>
              <p className="prod-station-copy">
                Final files unlock on their own once the linked invoice is
                paid. No chasing, no sending the zip early and hoping.
              </p>
            </div>
          </div>
        </section>

        <section className="landing-section" id="plans">
          <div className="section-kicker">Plans</div>
          <h2 className="section-heading">Start free, upgrade when it fills up</h2>
          <div className="plans-table-wrap">
            <table className="plans-table">
              <thead>
                <tr>
                  <th scope="col">Plan</th>
                  <th scope="col">Price</th>
                  <th scope="col">What is included</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="plan-name-cell">{PLANS.free.name}</td>
                  <td className="plan-price-cell">{PLANS.free.priceLabel}</td>
                  <td>
                    {PLANS.free.maxProjects} projects, {PLANS.free.maxClients}{" "}
                    clients, approvals and comments.
                  </td>
                </tr>
                <tr>
                  <td className="plan-name-cell">{PLANS.pro.name}</td>
                  <td className="plan-price-cell">{PLANS.pro.priceLabel}</td>
                  <td>
                    {PLANS.pro.maxProjects} projects, {PLANS.pro.maxClients}{" "}
                    clients, payment gated files and the audit log.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="meta" style={{ marginTop: 16 }}>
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
