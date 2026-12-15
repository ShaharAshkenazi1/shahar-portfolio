import { afterEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { REF_RE, esc, isAllowedOrigin, isBot, isIsrael } from "./serverMeta";

const req = (headers: Record<string, string>) => new Request("https://x.test", { headers }) as unknown as NextRequest;

describe("isAllowedOrigin (guards the emails to Shahar)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("allows the production site by origin or referer", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NODE_ENV", "production");
    expect(isAllowedOrigin(req({ origin: "https://shahar-ashkenazi.com" }))).toBe(true);
    expect(isAllowedOrigin(req({ referer: "https://www.shahar-ashkenazi.com/projects/headup" }))).toBe(true);
  });

  it("rejects other sites and missing headers in production", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NODE_ENV", "production");
    expect(isAllowedOrigin(req({ origin: "https://evil.example" }))).toBe(false);
    expect(isAllowedOrigin(req({}))).toBe(false);
  });

  it("allows Vercel previews so the form can be tested there", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NODE_ENV", "production");
    expect(isAllowedOrigin(req({ origin: "https://evil.example" }))).toBe(true);
  });
});

describe("personal-link code (?r=)", () => {
  it("accepts lowercase letters, digits and dashes up to 40 chars", () => {
    expect(REF_RE.test("papaya")).toBe(true);
    expect(REF_RE.test("island-tpm-2")).toBe(true);
    expect(REF_RE.test("a".repeat(40))).toBe(true);
  });

  it("rejects uppercase, symbols, a leading dash and over-long codes", () => {
    for (const bad of ["Papaya", "a b", "-x", "a<b", "a".repeat(41), ""]) expect(REF_RE.test(bad)).toBe(false);
  });
});

describe("isBot", () => {
  it("flags crawlers and link-preview bots, not normal browsers", () => {
    expect(isBot(req({ "user-agent": "Googlebot/2.1" }))).toBe(true);
    expect(isBot(req({ "user-agent": "WhatsApp/2.23" }))).toBe(true);
    expect(isBot(req({ "user-agent": "Mozilla/5.0 HeadlessChrome/120" }))).toBe(true);
    expect(isBot(req({ "user-agent": "Mozilla/5.0 (iPhone) Safari/604.1" }))).toBe(false);
  });
});

describe("esc", () => {
  it("escapes HTML so a requester's name can't inject markup into the email", () => {
    expect(esc(`<b>"Tom" & 'Jerry'</b>`)).toBe("&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;");
  });
});

describe("isIsrael", () => {
  it("is true only for the IL country code", () => {
    expect(isIsrael("IL")).toBe(true);
    expect(isIsrael("il")).toBe(true);
    for (const c of ["US", "", "DE"]) expect(isIsrael(c)).toBe(false);
  });
});
