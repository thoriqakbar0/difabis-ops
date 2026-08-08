# Kastuli

Kastuli is an open-source, cloud-first point-of-sale starter for small shops. The first release focuses on a single store: products, stock-on-hand, sales, and secure access through an allowlisted Google account.

> The data foundation is initialized. Product management and checkout flows are the next implementation slices; this repository does not yet represent a production-ready POS.

## Why this stack

- **Cloudflare Workers** runs the full-stack application.
- **Cloudflare D1** stores relational POS and authentication data.
- **React Router** provides server rendering, routes, and mutations using Cloudflare's official starter.
- **Drizzle ORM** keeps the SQLite schema typed and produces reviewable migrations.
- **Better Auth** handles Google OAuth without introducing a hosted authentication dependency.
- **Tailwind CSS, TypeScript, and Vitest** support the interface and verification workflow.

The Cloudflare starter currently pins React Router 7. Keep React Router and `@react-router/dev` on the same version when upgrading.

## Current scope

The initial migration includes:

- Google OAuth users, accounts, sessions, and verification records
- Products with unique SKUs, integer minor-unit prices, and non-negative stock
- Completed sales with idempotency keys
- Immutable sale-line snapshots for product names, SKUs, prices, and quantities

Multi-store support, offline sync, product variants, suppliers, discounts, taxes, returns, and staff roles are intentionally deferred.

## Local setup

### Prerequisites

- Node.js 24 or newer
- pnpm 10 or newer
- A Cloudflare account
- A Google OAuth web application

### 1. Install dependencies

```sh
pnpm install
```

### 2. Configure local secrets

```sh
cp .dev.vars.example .dev.vars
```

Set a secret containing at least 32 random characters, your Google OAuth credentials, and one or more comma-separated allowed email addresses.

For local Google OAuth, add this authorized redirect URI in Google Cloud:

```text
http://localhost:5173/api/auth/callback/google
```

### 3. Prepare D1

The committed D1 identifier is a local-development placeholder. Apply the migration locally:

```sh
pnpm db:migrate:local
```

### 4. Start Kastuli

```sh
pnpm dev
```

Open `http://localhost:5173`.

## Create a Cloudflare deployment

Create the production database:

```sh
pnpm exec wrangler d1 create kastuli
```

Replace the placeholder `database_id` in `wrangler.json` with the returned identifier, then apply migrations:

```sh
pnpm exec wrangler d1 migrations apply kastuli --remote
```

Add the required secrets without committing their values:

```sh
pnpm exec wrangler secret put BETTER_AUTH_SECRET
pnpm exec wrangler secret put BETTER_AUTH_URL
pnpm exec wrangler secret put GOOGLE_CLIENT_ID
pnpm exec wrangler secret put GOOGLE_CLIENT_SECRET
pnpm exec wrangler secret put ALLOWED_GOOGLE_EMAILS
```

Use the production callback URL in Google Cloud:

```text
https://YOUR_DOMAIN/api/auth/callback/google
```

Deploy:

```sh
pnpm deploy
```

## Development checks

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm exec wrangler deploy --dry-run
```

Generate a migration after changing `app/lib/db/schema.ts`:

```sh
pnpm db:generate
```

Review generated SQL before applying it.

## Architecture

- `app/lib/db/schema.ts` owns the relational schema and database constraints.
- `app/lib/env.server.ts` parses Worker configuration and the Google email allowlist.
- `app/lib/auth.server.ts` composes Better Auth with D1 for each request.
- `app/routes/api.auth.$.ts` exposes Better Auth under `/api/auth/*`.
- `migrations/` is the production source of truth for D1 changes.
- `workers/app.ts` is the Cloudflare composition root.

## Security model

Only verified Google accounts listed in `ALLOWED_GOOGLE_EMAILS` may create users or new sessions. Better Auth keys identity through the provider account, while normalized email addresses control installation access. After removing an email, delete that user’s existing session records to revoke access immediately. Secrets belong in `.dev.vars` locally and in Cloudflare Workers secrets in production.

## License

Kastuli is available under the [MIT License](LICENSE).
