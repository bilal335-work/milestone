<img src="docs/logo.svg" alt="Milestone logo" width="56" />

# Milestone

A client delivery portal for freelancers and small studios.

Client work usually scatters across email threads, chat apps, and shared drive folders. Clients can't tell what's finished, what needs their sign-off, what's unpaid, or which zip is actually final. Milestone puts all of it in one portal: projects, Kanban tasks, shared calendars, comments, dated approvals, and invoices. Final archives stay locked until the linked invoice clears, so you don't have to chase payment after handing over the files.

The seeded demo workspace (Fernwood Studio, Harbour Dental, and Fern Bakery) uses fictional data, and demo payments don't charge a card. You can also sign up for a real workspace at `/signup` and invite your own clients or teammates.

## Screenshots

All captures come from the live app running locally.

### Landing page

![Milestone landing page](docs/screenshots/landing-page.png)

### Studio dashboard

![Milestone dashboard with live project counts, weekly progress candles, team collaboration, and time tracker](docs/screenshots/dashboard.png)

### Kanban tasks board

![Milestone four-column Kanban board with priority flags and drag-and-drop stages](docs/screenshots/tasks.png)

### Shared calendar

![Milestone monthly calendar with daily agenda and upcoming deadlines](docs/screenshots/calendar.png)

### Workspace settings

![Milestone workspace settings for profile, notifications, and studio accent color](docs/screenshots/settings.png)

## What works today

- **Real accounts and sessions**: Sign up as a workspace owner, log in, and log out. Passwords use Node `scrypt` with per-user random salts and timing-safe checks. Sessions run on HMAC SHA-256 signed `httpOnly` cookies.
- **Single-use invite links**: Owners can invite teammates or client users by email and role. Invite tokens are 32 random bytes stored only as SHA-256 hashes and expire after 7 days.
- **Server-enforced tenant isolation**: Every tenant table carries an `organisationId`, and client users are scoped again by `clientId` on the server. Guessing another client's URL returns `404`.
- **Workspace views**: Multi-page routes under a persistent app shell with per-page skeleton loading: Dashboard (`/dashboard`), Kanban board (`/dashboard/tasks`), monthly calendar (`/dashboard/calendar`), Analytics (`/dashboard/analytics`, `7D`/`30D`/`90D` + CSV export), Team directory (`/dashboard/team`), Help center (`/dashboard/help`), and account Settings (`/dashboard/settings`).
- **Portal pages**: Dedicated views for Projects (`/projects`, `/projects/[id]`), Clients (`/clients`), Approvals (`/approvals`), Invoices (`/invoices`), Billing (`/billing`), Team & Invites (`/team`), and Activity (`/activity`), all sharing the same layout and navigation shell.
- **Timezone-aware dates**: Signup captures the user's browser timezone so due dates, calendars, and timestamps stay aligned.
- **Review and approval rules**: Deliverables move from draft to review to approved through one server-side transition table, so approved work can't quietly slip backwards.
- **Payment-gated final files**: Upload real files (up to 10 MB) as deliverable versions. Team members can always download, non-final drafts stay open for feedback, and final files unlock the moment their linked invoice is paid. Downloads are checked on the server every time.
- **Server-enforced plan caps**: Free workspaces cap at 3 active projects and 2 clients. Upgrading to Pro raises both limits to 50.
- **Dated audit log**: Signups, invites, approvals, comments, payments, and plan changes record an actor and timestamp.

## What's simulated right now

- **Payments and plan upgrades**: Clicking pay or upgrade updates the database in demo mode. No card is asked for and no money moves.
- **Email delivery**: Creating an invite shows a copyable invite link in the UI instead of sending an outbound email.
- **File storage**: Uploaded deliverable files are stored in SQLite with their versions and lock state. That suits this demo scale; a production version would move binaries to S3-compatible object storage.
- **Password resets**: Not wired up yet.

## Stack

- Next.js 15 (App Router) and TypeScript
- Tailwind CSS v4, Motion, Lucide icons, and Lenis smooth scroll
- Prisma with SQLite for local development
- Zod for API input validation
- Vitest for unit and integration tests (`43/43` passing)

Pure domain rules (permissions, deliverable transitions, payment gate, invite rules, plan limits) live in `src/lib/domain.ts` with zero framework or database imports. Prisma persistence lives in `src/lib/store.ts` and `src/lib/accounts.ts`.

## Run it locally

Requires Node 20+.

```bash
git clone https://github.com/bilal335-work/milestone.git
cd milestone
npm install
npm run setup
npm run dev
```

`npm run setup` copies `.env.example` to `.env` if missing, generates the Prisma client, pushes the SQLite schema to `prisma/dev.db`, and seeds the fictional Fernwood Studio demo workspace. On hosted standalone deploys, the server initializes the database on boot and stores it outside the release folder so visitor data persists across deploys. To reset the demo workspace locally, run `FORCE_DEMO_SEED=1 npx tsx prisma/seed.ts`.

Open `http://localhost:3000`. Create a fresh workspace on `/signup`, or sign in with one of the fictional demo accounts on `/login`:

| Role | Email | Password |
| --- | --- | --- |
| Workspace owner | `owner@demo.milestone.app` | `demo-owner` |
| Team member | `member@demo.milestone.app` | `demo-member` |
| Client (Harbour Dental) | `client@demo.milestone.app` | `demo-client` |
| Client (Fern Bakery) | `fern@demo.milestone.app` | `demo-client` |

## Tests and checks

```bash
npm test
npm run typecheck
npm run build
```

`npm test` resets a separate `prisma/test.db` database before running, so your local `prisma/dev.db` stays untouched.

## License

MIT. See [LICENSE](LICENSE).
