# Kastuli

> [!WARNING]
> **Deprecated.** Kastuli is no longer maintained. The code and models remain available for reference. Please avoid using it for new deployments.

I’d like two coffees please. I’ll have mine here and take the other one with me.

There goes my idea of putting a `DineIn` or `Takeaway` field on an order.

I help run Difabis, a café in Mojokerto. Kastuli is my attempt at writing down how the place works in sufficient detail to be able to run a till off it. In `kastuli_orders.qnt` I do in fact have a choice of service on the order. It’s what I use to fill in the next line. I have to keep the answer on the line itself as well, even when I’m selling two of the very same thing.

You can run that example as a model in Quint. For the actual 36 items on the menu have a look in `alloy/difabis_menu.als`. The five in the simulation are there to give me something to sell.

So far the only part I can offer you in a browser is the login. It runs on Cloudflare Workers with Better Auth, D1 and Google.

## Local login

I’d have a Google OAuth web client handy before starting. You’ll also need a Cloudflare account to run Alchemy locally. I use Node.js 24 or later and pnpm 10 or later.

Run `pnpm install`. There are three copies of `.env.example` to copy to `.env`, each in its own directory.

| Directory | What goes there |
| --- | --- |
| `apps/server/` | Google client ID and secret, a `BETTER_AUTH_SECRET` of at least 32 characters and `ALLOWED_GOOGLE_EMAILS` separated by commas |
| `apps/web/` | The web app’s local settings |
| `packages/infra/` | A strong `ALCHEMY_PASSWORD` |

The address I give Google for the authorised redirect is `http://localhost:3000/api/auth/callback/google`. That’s the API at `http://localhost:3000`. The address I open myself after running `pnpm infra:login` and `pnpm dev` is `http://localhost:5173`.

There’s a fairly easy way of locking yourself out of this installation. Leave your own address off the list. You need a verified Google address on there and I haven’t provided a test account or a way of dispensing with Google.

## Models

If you wait until I’m signed in and *then* remove me, I can still have a session and be refused service. I have to be on the list afresh for each protected request. There’s a rather nice example of the distinction in `kastuli_login.qnt`. Put me back on the list and the session can be good again. You couldn’t do that for me if I’d signed out.

I’ve left Google’s redirects, cookies, database timing and deployment out of the model.

| For | Have a look in |
| --- | --- |
| The two coffees | `kastuli_orders.qnt` |
| What the cashier would see | `kastuli_views.qnt`, `kastuli_components.qnt` |
| Forecasting | `kastuli_forecast.qnt` |
| Menu, roles and navigation | `alloy/` |

I ran `quint typecheck` and `quint run` on the Quint files and `alloy exec` on the Alloy ones. The checks are bounded. I haven’t exhausted the possibilities of even a fairly modest coffee order.
