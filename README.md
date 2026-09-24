# Kastuli

Kastuli is a café operations project. The current executable surface is a web login backed by Google OAuth, Better Auth, Cloudflare Workers, and D1. The operations flows are still formal models, not implemented POS screens.

## Local login

Requires Node.js 24+, pnpm 10+, a Cloudflare account for local Alchemy development, and a Google OAuth web client.

1. Run `pnpm install`.
2. Copy `apps/server/.env.example` to `apps/server/.env`, `apps/web/.env.example` to `apps/web/.env`, and `packages/infra/.env.example` to `packages/infra/.env`.
3. Set the server's Google client ID and secret, `BETTER_AUTH_SECRET` (at least 32 characters), and `ALLOWED_GOOGLE_EMAILS` (comma-separated). Set a strong `ALCHEMY_PASSWORD` in the infra environment.
4. Configure `http://localhost:3000/api/auth/callback/google` as an authorized Google OAuth redirect URI.
5. Run `pnpm infra:login`, then `pnpm dev`.

The web app runs at `http://localhost:5173` and the API at `http://localhost:3000`. An approved, verified Google identity can sign in. The API checks the allowlist again on each protected request, so removing an email denies access to an existing session. Signing out ends the session. No example credentials or bypass login are provided.

## Models

- `kastuli_login.qnt`: Google identity, allowlist, session access, sign-out, and revocation.
- `kastuli_orders.qnt`, `kastuli_views.qnt`, `kastuli_components.qnt`, `kastuli_forecast.qnt`: operations and proposed interface behavior.
- `alloy/`: menu and role/navigation models.

The models abstract provider redirects, cookies, database timing, and deployment. They should be updated before the corresponding product behavior changes. Use `quint typecheck` and `quint run` for Quint; use `alloy exec` for Alloy. The checked examples and invariants are bounded, not proofs of all possible behavior.
