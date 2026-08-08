import { normalizeEmail } from "./env.server";

/** Minimal identity projection used by the Google allowlist policy. */
export type GoogleIdentity = Readonly<{
  email: string;
  emailVerified: boolean;
}>;

/** Decide whether a verified Google identity may access this installation. */
export function hasGoogleAccess(
  identity: GoogleIdentity | null,
  allowedEmails: ReadonlySet<string>,
): boolean {
  return (
    identity?.emailVerified === true &&
    allowedEmails.has(normalizeEmail(identity.email))
  );
}
