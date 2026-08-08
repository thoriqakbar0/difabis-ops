import { normalizeEmail } from "./config";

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

/** Retain a session only while its verified Google identity remains allowlisted. */
export function retainAllowedGoogleSession<
  Session extends Readonly<{ user: GoogleIdentity }>,
>(session: Session | null, allowedEmails: ReadonlySet<string>): Session | null {
  return session && hasGoogleAccess(session.user, allowedEmails)
    ? session
    : null;
}
