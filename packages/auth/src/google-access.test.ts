import { describe, expect, it } from "vitest";
import { hasGoogleAccess, retainAllowedGoogleSession } from "./google-access";

const allowlist = new Set(["owner@example.com"]);

describe("Google access policy", () => {
  it("allows a verified identity on the allowlist", () => {
    expect(
      hasGoogleAccess(
        { email: "OWNER@example.com", emailVerified: true },
        allowlist,
      ),
    ).toBe(true);
  });

  it("retains an existing session while its identity remains allowed", () => {
    const session = {
      user: { email: "OWNER@example.com", emailVerified: true },
      token: "existing-session",
    };

    expect(retainAllowedGoogleSession(session, allowlist)).toBe(session);
  });

  it("drops an existing session after its email is removed", () => {
    const session = {
      user: { email: "former-owner@example.com", emailVerified: true },
      token: "existing-session",
    };

    expect(retainAllowedGoogleSession(session, allowlist)).toBeNull();
  });

  it("blocks an unverified identity", () => {
    expect(
      hasGoogleAccess(
        { email: "owner@example.com", emailVerified: false },
        allowlist,
      ),
    ).toBe(false);
  });
});
