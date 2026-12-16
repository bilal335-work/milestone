<img src="docs/logo.svg" alt="Milestone logo" width="56" />

# Milestone

A client delivery portal for freelancers and small agencies.

Client work usually lives in email threads, chat messages and shared drive links. Clients can't tell what's done, what needs their approval, what they owe, or which file is the final one. Milestone puts all of that in one place: projects, milestones, deliverables, comments, approvals and invoices. Final files stay locked until the linked invoice is paid, so nobody has to chase payment or hand work over early and hope.

I'm building this as a portfolio project, so the seeded demo data is fictional. Fernwood Studio and its clients aren't real, and payments in the demo don't move money. You can also sign up with a real account and run your own workspace.

## Screenshots

These use the demo data, so Fernwood Studio and Harbour Dental are made up.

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

- Real accounts: sign up to create a new workspace as its owner, log in, log out. Passwords are hashed with Node's `scrypt` and random salts, never stored in plain text. Sessions use signed httpOnly cookies.
- Invites: workspace owners can invite team members and client users by email with a role. Invite tokens are random, stored as SHA-256 hashes, and expire after 7 days. Accepting an invite sets a password and joins the right organisation and client scope.
- One-click demo accounts for reviewers in the fictional Fernwood Studio workspace (owner, team member and client).
- Role based access checked on the server against SQLite via Prisma. Client accounts only see their own projects, deliverables, comments, invoices and activity, including when they guess URLs.
- Clients page to add new clients within plan limits, plus Dashboard, Projects, Milestones, Deliverables and file version history.
- Approval flow with real rules: the team sends work for review, only the client who owns the project can approve or request changes, and approved work can't quietly move backwards.
- Comments on projects, with an activity feed that refreshes itself every few seconds.
- Invoices with a payment gate. A final deliverable stays locked for the client until its invoice is paid, then it unlocks.
- Plan limits enforced on the server. The seeded demo workspace starts on the free plan at its project limit, so you can see the limit message, upgrade in demo mode, and create another project.
- Input validation on every API route, plus plain error messages and empty states instead of blank screens.
- Audit log for workspace creation, invites, clients, projects, approvals, payments, comments and plan changes.

## What's not wired up yet, honestly

- Email sending is not wired up yet. When an owner creates an invite, the UI shows the invite link to copy and send directly.
- Password resets aren't built yet.
- Payments and plan upgrades are simulated. No card is taken and no money moves. The production design uses Stripe Checkout, with invoice and plan status set only by verified webhooks.
- Files are metadata only. You can see names, versions and lock states, but uploads and downloads aren't wired to storage yet.
- Activity updates poll every five seconds instead of using sockets.
- Demo accounts use fictional data (Fernwood Studio, Harbour Dental, Fern Bakery). Running the seed script resets only that demo workspace and leaves real workspaces alone.

None of that is hidden in the interface. Demo and invite screens say so plainly.

## Stack

- Next.js with the App Router and TypeScript
- Prisma with SQLite for local development by default
- Plain CSS, no component library, so the interface stays easy to read and change
- Zod for request validation
- Vitest for unit and integration tests

The domain rules (permissions, status flow, payment gate, invite rules, plan limits) live in `src/lib/domain.ts` with no framework or database code in them. The Prisma backed data layer lives in `src/lib/store.ts` and `src/lib/accounts.ts`.

## Run it locally

You need Node 20 or newer.

```bash
git clone <this repo>
cd milestone
npm install
npm run setup
npm run dev
```

`npm run setup` does four things in one go: copies `.env.example` to `.env` if you don't have one yet, generates the Prisma client, creates the local SQLite database (`prisma/dev.db`), and seeds the fictional Fernwood Studio demo workspace. `.env.example` uses `DATABASE_URL="file:./dev.db"` and placeholder variables with no real secrets.

Open http://localhost:3000. You can either create a brand new workspace on `/signup`, or use one of the fictional demo logins on `/login`:

| Role | Email | Password |
| --- | --- | --- |
| Workspace owner | owner@demo.milestone.app | demo-owner |
| Team member | member@demo.milestone.app | demo-member |
| Client (Harbour Dental) | client@demo.milestone.app | demo-client |
| Client (Fern Bakery) | fern@demo.milestone.app | demo-client |

A good way to see the payment gate: sign in as the Harbour Dental client, open the website project, and notice the final files are locked. Then open Invoices, pay INV-1002 in demo mode, and check the project again. The files are unlocked.

To try the real account and invite flow: go to `/signup` to create a fresh workspace, add a client on `/clients`, create a project on `/projects`, then open `/team` to create a client invite link. Open that link in a private window, set a password, and check that the invited client only sees their own client's projects.

## Tests

```bash
npm test
npm run typecheck
npm run build
```

`npm test` uses a separate SQLite test database (`prisma/test.db`) and resets its schema before each run, so it won't touch your local `prisma/dev.db`. The tests cover pure domain rules, password hashing, signup, invite tokens and expiry, tenant isolation across organisations and clients, the approval flow, comment access, plan limits, and the payment gate.

## Architecture notes

- Every tenant owned table carries an `organisationId`, and every query is scoped by it. Client users are scoped again by `clientId`. The checks live in `src/lib/domain.ts` and are enforced in `src/lib/store.ts` and API routes, so hiding a button is never the security model.
- When a client asks for another client's project (or a user from another organisation asks for a record), the API answers with 404 as if it doesn't exist. That stops id guessing from confirming what's in the system.
- Deliverable status changes go through one transition table that says who can move what, from where, to where. The interface reads the same table to decide which buttons to show.
- The payment gate is one function: team members can always download, non-final files are never gated, and final files need a paid linked invoice.
- Passwords are hashed with Node `scrypt` and a per-user random salt, checked with `timingSafeEqual`. Invite tokens are 32 random bytes, stored only as SHA-256 hashes. Sessions are HMAC SHA-256 signed httpOnly cookies.

More detail is in [docs/architecture.md](docs/architecture.md).

## Roadmap

1. Switch Prisma provider to PostgreSQL for hosted deployments with migrations
2. Email notifications and password reset links
3. File uploads to S3 compatible storage with signed URLs, type and size checks, and real downloads behind the payment gate
4. Stripe test mode: Checkout for invoices, Billing Portal for the agency plan, webhook handler with signature checks and idempotent event handling
5. Socket based realtime comments and approvals, keeping polling as a fallback
6. Playwright tests for the full end-to-end flow in CI

## Licence

MIT. See [LICENSE](LICENSE).
