import { env } from "@kastuli/env/web";
import { createAuthClient } from "better-auth/react";

/** Better Auth browser client targeting Kastuli's Hono API Worker. */
export const authClient = createAuthClient({
  baseURL: new URL("/api/auth", env.VITE_SERVER_URL).toString(),
});
