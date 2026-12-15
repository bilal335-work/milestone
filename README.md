# Milestone

A client delivery portal for freelancers and small agencies.

Client work usually lives in email threads, chat messages and shared drive links. Clients can't tell what's done, what needs their approval, what they owe, or which file is the final one. Milestone puts all of that in one place: projects, milestones, deliverables, comments, approvals and invoices. Final files stay locked until the linked invoice is paid, so nobody has to chase payment or hand work over early and hope.

I'm building this as a portfolio project, so the demo data is fictional. Northwind Studio and its clients aren't real, and payments in the demo don't move money. The code and the product thinking are the point.

## Screenshots

These use the demo data, so Northwind Studio and Harbour Dental are made up.

### Landing page

![Milestone landing page](docs/screenshots/landing-page.png)

*The landing page.*

### Client dashboard

![Client dashboard for the Harbour Dental demo account](docs/screenshots/client-dashboard.png)

*What the client sees after logging in.*

### Project detail, deliverables and comments

![Project detail page with milestones, deliverables and comments](docs/screenshots/project-detail.png)

*A project page. The final archive stays locked until its invoice is paid.*

### Approvals queue

![Approvals queue showing a deliverable waiting for client review](docs/screenshots/approvals-queue.png)

*Work waiting for the client to approve or send back.*

### Invoices page

![Invoices page showing an open demo invoice](docs/screenshots/invoices-page.png)

*Invoices. Paying here is a demo action, no card is charged.*

## What works today

- Sign in with demo accounts for three roles: workspace owner, team member and client
- Role based access checked on the server. Client accounts only see their own projects, deliverables, comments and invoices, including when they guess URLs
- Dashboard with counts for active projects, approvals waiting, changes requested and unpaid invoices
- Projects with milestones, deliverables and file version history
- Approval flow with real rules: the team sends work for review, only the client who owns the project can approve or request changes, and approved work can't quietly move backwards
- Comments on projects, with an activity feed that refreshes itself every few seconds
- Invoices with a payment gate. A final deliverable stays locked for the client until its invoice is paid, then it unlocks
- Plan limits enforced on the server. The demo starts on the free plan at its project limit, so you can see the limit message, upgrade in demo mode, and create another project
- Input validation on every API route, plus plain error messages and empty states instead of blank screens
- Audit log for approvals, payments, comments, project creation and plan changes

## What's demo only, honestly

- Data lives in memory and resets when the server restarts. There's no database yet.
- Passwords are checked against seeded demo accounts. There are no real signups, invites or password resets yet.
- Payments and plan upgrades are simulated. No card is taken and no money moves. The production design uses Stripe Checkout, with invoice and plan status set only by verified webhooks.
- Files are metadata only. You can see names, versions and lock states, but uploads and downloads aren't wired to storage yet.
- Activity updates poll every five seconds instead of using sockets.

None of that is hidden in the interface. Demo screens say so where it matters.

## Stack

- Next.js with the App Router and TypeScript
- Plain CSS, no component library, so the interface stays easy to read and change
- Zod for request validation
- Vitest for unit and integration tests

The domain rules (permissions, status flow, payment gate, plan limits) live in `src/lib/domain.ts` with no framework code in them. The data layer in `src/lib/store.ts` is a seeded in-memory store behind plain functions, ready to swap for PostgreSQL and Prisma without rewriting pages.

## Run it locally

You need Node 20 or newer.

```bash
git clone <this repo>
cd milestone
npm install
npm run dev
```

Open http://localhost:3000 and use one of the demo logins on the sign in page, or type them in:

| Role | Email | Password |
| --- | --- | --- |
| Workspace owner | owner@demo.milestone.app | demo-owner |
| Team member | member@demo.milestone.app | demo-member |
| Client (Harbour Dental) | client@demo.milestone.app | demo-client |
| Client (Fern Bakery) | fern@demo.milestone.app | demo-client |

A good way to see the main flow: sign in as the Harbour Dental client, open the website project, and notice the final files are locked. Then open Invoices, pay INV-1002 in demo mode, and check the project again. The files are unlocked. Sign in as the owner to see the same workspace from the agency side, and try creating a fourth project to hit the free plan limit.

No environment variables are needed for the demo. `.env.example` lists the ones the production version will use.

## Tests

```bash
npm test
npm run typecheck
npm run build
```

The tests cover the permission matrix, client isolation, the approval flow, comment access, plan limits, and the payment gate unlocking after an invoice is paid. There are 24 tests at the moment and they all pass.

## Architecture notes

- Every record carries an organisation id, and every query is scoped by it. Client users are scoped again by client id. The checks live in the domain layer and run in API routes, so hiding a button is never the security model.
- When a client asks for another client's project, the API answers as if it doesn't exist. That stops id guessing from confirming what's in the system.
- Deliverable status changes go through one transition table that says who can move what, from where, to where. The interface reads the same table to decide which buttons to show.
- The payment gate is one function: team members can always download, non-final files are never gated, and final files need a paid linked invoice.
- Sessions are signed, httpOnly cookies. That part is fine to keep. Password storage is not, and it's labelled demo only in the code.

More detail is in [docs/architecture.md](docs/architecture.md).

## Roadmap

1. PostgreSQL and Prisma behind the existing store functions, with seed and reset scripts
2. Real accounts: hashed passwords, email invites with expiring tokens, password reset
3. File uploads to S3 compatible storage with signed URLs, type and size checks, and real downloads behind the payment gate
4. Stripe test mode: Checkout for invoices, Billing Portal for the agency plan, webhook handler with signature checks and idempotent event handling
5. Socket based realtime comments and approvals, keeping polling as a fallback
6. Email notifications for review requests, approvals and invoice reminders
7. Playwright tests for the full flow: send for review, client approves, invoice paid, download unlocks
8. Deploy a public demo with a nightly data reset

## Licence

MIT. See [LICENSE](LICENSE).
