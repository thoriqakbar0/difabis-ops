# Kastuli

Kastuli is an open-source, cloud-first point-of-sale foundation for small shops. The first release focuses on one store: products, stock-on-hand, completed sales, and secure access through allowlisted Google accounts.

> Product management and checkout flows are not implemented yet. This repository provides their data, authentication, API, and deployment foundation—not a production-ready POS.

## Stack

Kastuli is generated with [Better-T-Stack](https://better-t-stack.dev) and records its reproducible configuration in [`bts.jsonc`](bts.jsonc):

- **React Router** web application
- **Hono** API Worker
- **tRPC** end-to-end API contracts
- **Cloudflare Workers and D1**, provisioned with Alchemy
- **Drizzle ORM** and reviewed SQL migrations
- **Better Auth** with Google OAuth and an email allowlist
- **Tailwind CSS**, a shared UI package, Biome, Vitest, and strict TypeScript

The web and API run as separate Workers. Browser requests use tRPC for typed API calls and send session cookies to the Hono Worker.

## Current scope

The baseline migration includes:

- Google OAuth users, accounts, sessions, and verification records
- Products with unique SKUs, integer minor-unit prices, and non-negative stock
- Completed sales with idempotency keys
- Immutable sale-line snapshots for names, SKUs, prices, and quantities

Multi-store support, offline sync, product variants, suppliers, discounts, taxes, returns, and staff roles are intentionally deferred.

## Local setup

### Prerequisites

- Node.js 24 or newer
- pnpm 10 or newer
- A Cloudflare account authenticated for local Alchemy development
- A Google OAuth web application

### 1. Install dependencies

```sh
pnpm install
```

### 2. Configure local environment files

```sh
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
cp packages/infra/.env.example packages/infra/.env
```

Set a Better Auth secret of at least 32 characters, Google OAuth credentials, one or more comma-separated allowed email addresses, and a strong Alchemy state password.

Keep these local origins aligned:

```dotenv
# apps/server/.env
BETTER_AUTH_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:5173

# apps/web/.env
VITE_SERVER_URL=http://localhost:3000
```

Add this authorized callback URI in Google Cloud:

```text
http://localhost:3000/api/auth/callback/google
```

### 3. Authenticate Alchemy and start Kastuli

Authenticate once with the Cloudflare account that owns the deployment:

```sh
pnpm infra:login
```

Then start the stack:

```sh
pnpm dev
```

Alchemy starts the web application at `http://localhost:5173`, starts the API at `http://localhost:3000`, provisions local D1, and applies the committed migrations.

## Deployment

Configure the production values in the same environment files or your deployment environment:

- `BETTER_AUTH_URL`: canonical API Worker origin
- `CORS_ORIGIN`: canonical web Worker origin
- `VITE_SERVER_URL`: canonical API Worker origin
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- `ALLOWED_GOOGLE_EMAILS`
- `BETTER_AUTH_SECRET`
- `ALCHEMY_PASSWORD`

The production Google callback must use the API origin:

```text
https://YOUR_API_DOMAIN/api/auth/callback/google
```

Deploy both Workers and D1 through Alchemy:

```sh
pnpm deploy
```

Follow the [Better-T-Stack Cloudflare and Alchemy guide](https://www.better-t-stack.dev/docs/guides/cloudflare-alchemy) when configuring Cloudflare credentials. Review the deployment plan before applying it. `pnpm destroy` removes managed infrastructure and is intentionally not part of normal development.

## Development workflow

Run the complete local quality gate:

```sh
pnpm check
```

This checks Biome, strict TypeScript across every workspace, Vitest, and production builds.

After changing `packages/db/src/schema`, generate and review the next additive migration:

```sh
pnpm db:generate
```

The existing `packages/db/src/migrations/0000_minor_mockingbird.sql` is the baseline. Do not replace or renumber it.

## Architecture

```text
apps/
├── web/       React Router UI and typed tRPC client
└── server/    Hono composition root for auth and tRPC
packages/
├── api/       tRPC context, authorization middleware, and routers
├── auth/      Better Auth, Google provider, and allowlist policy
├── db/        D1 schema and migrations
├── env/       Cloudflare and browser environment boundaries
├── infra/     Alchemy Cloudflare resources
└── ui/        Shared styles and future interface primitives
```

Better Auth is mounted at `/api/auth/*`; tRPC is mounted at `/trpc/*`. Private procedures derive the user from the incoming Better Auth cookie through shared authorization middleware.

## Security model

Only verified Google identities listed in `ALLOWED_GOOGLE_EMAILS` may create users, create sessions, or access protected tRPC procedures. Email addresses are normalized and current allowlist membership is checked on every protected API request. Email/password authentication is disabled.

Removing an email immediately blocks access to protected store data, even when the browser still holds an unexpired session cookie. Session rows expire normally and may also be deleted to invalidate those cookies. Never commit `.env` files, Alchemy state, Cloudflare credentials, or OAuth secrets.

## License

Kastuli is available under the [MIT License](LICENSE).
