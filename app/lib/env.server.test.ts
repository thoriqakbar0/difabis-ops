import { describe, expect, it } from "vitest";
import { normalizeEmail, parseAllowedGoogleEmails } from "./env.server";

describe("Google email allowlist", () => {
  it("normalizes whitespace and casing", () => {
    expect(normalizeEmail("  OWNER@Example.COM ")).toBe("owner@example.com");
  });

  it("parses more than one allowed account", () => {
    expect([
      ...parseAllowedGoogleEmails("owner@example.com, cashier@example.com"),
    ]).toEqual(["owner@example.com", "cashier@example.com"]);
  });

  it("rejects an empty allowlist", () => {
    expect(() => parseAllowedGoogleEmails(" , ")).toThrow(/at least one/);
  });
});
