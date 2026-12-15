# Architecture notes

## Shape of the app today

One Next.js app backed by SQLite through Prisma. Pages are server components that read from the database through scoped store functions. Small client components handle forms and buttons, call API routes, and refresh the page.

```
Browser
  |
  v
Next.js pages (server components) ---- src/lib/store.ts & accounts.ts (Prisma + SQLite)
  |
  v
API routes (validate with Zod) ------ src/lib/domain.ts (pure rules)
```

## Where the rules live

`src/lib/domain.ts` holds the product rules as plain functions with no framework or database imports:

- Who can see a project, invoice or activity entry
- Who can review a deliverable
- Which status changes are allowed, and by whom
- When a final file is downloadable
- Who can invite users, and whether an invite target, status or expiry is valid
- Plan limits

Pages use these functions to decide what to show. API routes and store functions use the same functions to decide what to allow. If the two ever disagree, the API wins, which is the safe direction.

## Tenant scoping

Every tenant owned record in `prisma/schema.prisma` carries an `organisationId`, with indexes on `(organisationId)` and `(organisationId, clientId)` for client scoped queries.

Team users (`owner` and `member`) see their whole organisation. Client users also carry a `clientId` and only see projects, deliverables, comments, invoices and activity entries tied to that client. Asking for another client's project or another organisation's record returns `null` from the store, which pages turn into `notFound()` and API routes turn into HTTP 404.

The tests in `tests/` cover both the pure rules and database-level isolation across organisations and clients.

## Data layer

`src/lib/db.ts` exports a singleton `PrismaClient`. `src/lib/store.ts` and `src/lib/accounts.ts` wrap Prisma queries behind focused functions (`visibleProjects`, `getProjectDetail`, `createProject`, `transitionDeliverable`, `signupOwner`, `createInvite`, `acceptInvite`, and so on).

Local development defaults to SQLite (`DATABASE_URL="file:./dev.db"`). Moving to PostgreSQL for hosted production only requires changing the datasource provider and running migrations.

`prisma/seed.ts` seeds the fictional Fernwood Studio demo workspace idempotently by resetting only `org-fernwood`, leaving any real workspaces untouched.

## Auth and invites

- **Passwords**: hashed with Node `crypto.scrypt` using a random 16-byte hex salt (`src/lib/crypto.ts`), verified with `timingSafeEqual`. Plain text passwords are never stored.
- **Sessions**: HMAC SHA-256 signed, httpOnly cookies (`src/lib/auth.ts`).
- **Signup**: `signupOwner` creates a new organisation on the free plan and creates its first user as `owner` inside a transaction.
- **Invites**: only an `owner` can create an invite (`member` or `client` scoped to a `clientId` in the same organisation). A 32-byte random token is generated, only its SHA-256 hash is saved in `Invite.tokenHash`, and an expiry (7 days) is stored in `expiresAt`. Accepting an invite atomically claims `acceptedAt` inside a transaction, creates the user with a hashed password, and sets the session cookie.
- **Email delivery**: not wired up yet. `POST /api/invites` returns the invite path once at creation time so the owner can copy and send it directly.

## Billing design

Paying an invoice and upgrading the plan are currently demo actions that update status in SQLite and write an audit entry. The interface says so.

The production design:

1. Client clicks pay. The server creates a Stripe Checkout session for that invoice and redirects.
2. Stripe sends a webhook. The server verifies the signature, checks the event id against a processed events table so replays do nothing, then marks the invoice paid.
3. The payment gate reads invoice status, so files unlock as soon as the webhook lands. The browser redirect never sets payment state.
4. Agency plans work the same way through Checkout and the Billing Portal. Plan limits read the subscription state the webhooks maintain.

Keeping payment state webhook driven is the important part. It means a closed tab or a faked redirect can't unlock files.

## Realtime

The activity feed polls `/api/activity` every five seconds. Comments post through the API and appear on refresh. Sockets are on the roadmap. The API shapes won't need to change much when they arrive, since events are already modelled as `AuditEntry` and `Comment` records with ids and timestamps.
