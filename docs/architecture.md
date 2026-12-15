# Architecture notes

## Shape of the app today

One Next.js app. Pages are server components that read from the store.
Small client components handle forms and buttons, call API routes, and
refresh the page. There's no separate backend service yet.

```
Browser
  |
  v
Next.js pages (server components) ---- src/lib/store.ts (seeded demo data)
  |
  v
API routes (validate with Zod) ------ src/lib/domain.ts (rules)
```

## Where the rules live

`src/lib/domain.ts` holds the product rules as plain functions:

- Who can see a project or invoice
- Who can review a deliverable
- Which status changes are allowed, and by whom
- When a final file is downloadable
- Plan limits

Pages use these functions to decide what to show. API routes use the same
functions to decide what to allow. If the two ever disagree, the API wins,
which is the safe direction.

## Tenant scoping

Every record has an `organisationId`. Team users (owner and member) see
their whole organisation. Client users also carry a `clientId` and only
see records tied to it. Asking for another client's project returns the
same response as asking for a project that doesn't exist.

The tests in `tests/` cover this directly, including direct id access.

## Data layer, and what replaces it

`src/lib/store.ts` is an in-memory store with seeded fictional data. It
resets on restart. That's a deliberate first step so the demo runs with
no setup.

The next step is PostgreSQL with Prisma. The store functions
(`visibleProjects`, `createProject`, `transitionDeliverable`, and so on)
are the seam: pages and API routes call them and don't care where the
data comes from. The schema maps closely to the types in `domain.ts`,
with `organisation_id` on every tenant owned table and indexes on
`(organisation_id, client_id)` for client scoped queries.

## Billing design

Today, paying an invoice and upgrading the plan are demo actions that
flip state in the store and write an audit entry. The interface says so.

The production design:

1. Client clicks pay. The server creates a Stripe Checkout session for
   that invoice and redirects.
2. Stripe sends a webhook. The server verifies the signature, checks the
   event id against a processed events table so replays do nothing, then
   marks the invoice paid.
3. The payment gate reads invoice status, so files unlock as soon as the
   webhook lands. The browser redirect never sets payment state.
4. Agency plans work the same way through Checkout and the Billing
   Portal. Plan limits read the subscription state the webhooks maintain.

Keeping payment state webhook driven is the important part. It means a
closed tab or a faked redirect can't unlock files.

## Realtime

The activity feed polls `/api/activity` every five seconds. Comments post
through the API and appear on refresh. Sockets are on the roadmap. The
API shapes won't need to change much when they arrive, since events are
already modelled as audit entries and comments with ids and timestamps.

## Auth

Sessions are HMAC signed, httpOnly cookies. Password checking is demo
only and labelled as such in `src/lib/auth.ts`. Real accounts need hashed
passwords, invite tokens and password reset, all on the roadmap.
