/** Runtime bindings and secrets required by Kastuli. */
export type AppEnv = Env & {
  readonly DB: D1Database;
  readonly ALLOWED_GOOGLE_EMAILS: string;
  readonly BETTER_AUTH_SECRET: string;
  readonly BETTER_AUTH_URL: string;
  readonly GOOGLE_CLIENT_ID: string;
  readonly GOOGLE_CLIENT_SECRET: string;
};

/** Parsed authentication configuration. */
export type AuthConfig = Readonly<{
  allowedGoogleEmails: ReadonlySet<string>;
  baseUrl: string;
  googleClientId: string;
  googleClientSecret: string;
  secret: string;
}>;

/** Normalize an email address for allowlist comparison. */
export function normalizeEmail(email: string): string {
  return email.trim().toLocaleLowerCase("en-US");
}

/** Parse a comma-separated Google email allowlist. */
export function parseAllowedGoogleEmails(value: unknown): ReadonlySet<string> {
  if (typeof value !== "string") {
    throw new Error("ALLOWED_GOOGLE_EMAILS must be a comma-separated string");
  }

  const emails = value
    .split(",")
    .map(normalizeEmail)
    .filter((email) => email.length > 0);

  if (emails.length === 0 || emails.some((email) => !email.includes("@"))) {
    throw new Error(
      "ALLOWED_GOOGLE_EMAILS must contain at least one valid email address",
    );
  }

  return new Set(emails);
}

function parseRequiredString(name: string, value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${name} is required`);
  }
  return value;
}

/** Parse authentication configuration at the Worker boundary. */
export function parseAuthConfig(env: AppEnv): AuthConfig {
  const baseUrl = parseRequiredString("BETTER_AUTH_URL", env.BETTER_AUTH_URL);
  try {
    new URL(baseUrl);
  } catch (cause) {
    throw new Error("BETTER_AUTH_URL must be an absolute URL", { cause });
  }

  const secret = parseRequiredString(
    "BETTER_AUTH_SECRET",
    env.BETTER_AUTH_SECRET,
  );
  if (secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters");
  }

  return {
    allowedGoogleEmails: parseAllowedGoogleEmails(env.ALLOWED_GOOGLE_EMAILS),
    baseUrl,
    googleClientId: parseRequiredString(
      "GOOGLE_CLIENT_ID",
      env.GOOGLE_CLIENT_ID,
    ),
    googleClientSecret: parseRequiredString(
      "GOOGLE_CLIENT_SECRET",
      env.GOOGLE_CLIENT_SECRET,
    ),
    secret,
  };
}
