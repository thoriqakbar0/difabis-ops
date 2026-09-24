import { createAuth } from "@kastuli/auth";
import type { AuthConfig } from "@kastuli/auth/config";
import { retainAllowedGoogleSession } from "@kastuli/auth/google-access";
import type { Context as HonoContext } from "hono";

/** Inputs supplied by the Hono tRPC adapter when creating request context. */
export type CreateContextOptions = Readonly<{
  authConfig: AuthConfig;
  context: HonoContext;
}>;

/** Resolve and authorize the Better Auth session for one tRPC request. */
export async function createContext({
  authConfig,
  context,
}: CreateContextOptions) {
  const session = await createAuth(authConfig).api.getSession({
    headers: context.req.raw.headers,
  });

  return {
    session: retainAllowedGoogleSession(
      session,
      authConfig.allowedGoogleEmails,
    ),
  };
}

/** Request context shared by all Kastuli tRPC procedures. */
export type Context = Awaited<ReturnType<typeof createContext>>;
