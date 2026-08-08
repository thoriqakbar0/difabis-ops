import { expo } from "@better-auth/expo";
import { createDb } from "@kastuli/db";
import * as schema from "@kastuli/db/schema/auth";
import {
  type BetterAuthOptions,
  type Auth as BetterAuthService,
  betterAuth,
} from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";

import type { AuthConfig } from "./config";
import { hasGoogleAccess } from "./google-access";

type KastuliAuthOptions = BetterAuthOptions & {
  plugins: [ReturnType<typeof expo>];
};

/** Create a request-scoped Better Auth service backed by Cloudflare D1. */
export function createAuth(
  config: AuthConfig,
): BetterAuthService<KastuliAuthOptions> {
  const secure = new URL(config.baseUrl).protocol === "https:";
  const options: KastuliAuthOptions = {
    appName: "Kastuli",
    baseURL: config.baseUrl,
    secret: config.secret,
    database: drizzleAdapter(createDb(), {
      provider: "sqlite",
      schema,
    }),
    socialProviders: {
      google: {
        clientId: config.googleClientId,
        clientSecret: config.googleClientSecret,
      },
    },
    trustedOrigins: [config.baseUrl, config.corsOrigin, "kastuli://"],
    plugins: [expo()],
    advanced: {
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: secure ? "none" : "lax",
        secure,
      },
    },
    databaseHooks: {
      user: {
        create: {
          before(user) {
            if (!hasGoogleAccess(user, config.allowedGoogleEmails)) {
              throw APIError.from("FORBIDDEN", {
                code: "EMAIL_NOT_ALLOWED",
                message:
                  "This Google account is not allowed to access this store.",
              });
            }
            return Promise.resolve({ data: user });
          },
        },
      },
      session: {
        create: {
          async before(session, context) {
            if (!context) {
              throw APIError.from("FORBIDDEN", {
                code: "EMAIL_NOT_ALLOWED",
                message: "Unable to verify access for this Google account.",
              });
            }

            const user = await context.context.internalAdapter.findUserById(
              session.userId,
            );
            if (!hasGoogleAccess(user, config.allowedGoogleEmails)) {
              throw APIError.from("FORBIDDEN", {
                code: "EMAIL_NOT_ALLOWED",
                message:
                  "This Google account is not allowed to access this store.",
              });
            }
          },
        },
      },
    },
  };

  return betterAuth(options);
}

/** Kastuli's request-scoped Better Auth service type. */
export type Auth = ReturnType<typeof createAuth>;
