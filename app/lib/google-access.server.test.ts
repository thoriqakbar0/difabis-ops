import { describe, expect, it } from "vitest";
import { hasGoogleAccess } from "./google-access.server";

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

  it("blocks a returning identity after its email is removed", () => {
    expect(
      hasGoogleAccess(
        { email: "former-owner@example.com", emailVerified: true },
        allowlist,
      ),
    ).toBe(false);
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
