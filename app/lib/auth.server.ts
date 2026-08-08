import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { createDatabase } from "./db.server";
import { authSchema } from "./db/schema";
import { normalizeEmail, parseAuthConfig, type AppEnv } from "./env.server";

/** Create the request-scoped authentication service. */
export function createAuth(env: AppEnv) {
  const config = parseAuthConfig(env);
  const database = createDatabase(env.DB);

  return betterAuth({
    appName: "Kastuli",
    baseURL: config.baseUrl,
    secret: config.secret,
    database: drizzleAdapter(database, {
      provider: "sqlite",
      schema: authSchema,
    }),
    socialProviders: {
      google: {
        clientId: config.googleClientId,
        clientSecret: config.googleClientSecret,
      },
    },
    trustedOrigins: [config.baseUrl],
    databaseHooks: {
      user: {
        create: {
          before(user) {
            if (
              !user.emailVerified ||
              !config.allowedGoogleEmails.has(normalizeEmail(user.email))
            ) {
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
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
