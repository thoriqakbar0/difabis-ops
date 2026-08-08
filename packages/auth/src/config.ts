/** Runtime strings used to configure Kastuli authentication. */
export type AuthBindings = Readonly<{
  ALLOWED_GOOGLE_EMAILS: string;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  CORS_ORIGIN: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
}>;

/** Parsed, normalized authentication configuration. */
export type AuthConfig = Readonly<{
  allowedGoogleEmails: ReadonlySet<string>;
  baseUrl: string;
  corsOrigin: string;
  googleClientId: string;
  googleClientSecret: string;
  secret: string;
}>;

/** Normalize an email address for allowlist comparison. */
export function normalizeEmail(email: string): string {
  return email.trim().toLocaleLowerCase("en-US");
}

/** Parse a comma-separated Google email allowlist and fail closed when empty. */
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

function parseOrigin(name: string, value: unknown): string {
  const parsed = parseRequiredString(name, value);
  try {
    const url = new URL(parsed);
    if (url.pathname !== "/" || url.search || url.hash) {
      throw new Error(`${name} must not contain a path, query, or fragment`);
    }
    return url.origin;
  } catch (cause) {
    throw new Error(`${name} must be an absolute origin`, { cause });
  }
}

/** Parse authentication configuration at the Cloudflare Worker boundary. */
export function parseAuthConfig(bindings: AuthBindings): AuthConfig {
  const secret = parseRequiredString(
    "BETTER_AUTH_SECRET",
    bindings.BETTER_AUTH_SECRET,
  );
  if (secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters");
  }

  return {
    allowedGoogleEmails: parseAllowedGoogleEmails(
      bindings.ALLOWED_GOOGLE_EMAILS,
    ),
    baseUrl: parseOrigin("BETTER_AUTH_URL", bindings.BETTER_AUTH_URL),
    corsOrigin: parseOrigin("CORS_ORIGIN", bindings.CORS_ORIGIN),
    googleClientId: parseRequiredString(
      "GOOGLE_CLIENT_ID",
      bindings.GOOGLE_CLIENT_ID,
    ),
    googleClientSecret: parseRequiredString(
      "GOOGLE_CLIENT_SECRET",
      bindings.GOOGLE_CLIENT_SECRET,
    ),
    secret,
  };
}
