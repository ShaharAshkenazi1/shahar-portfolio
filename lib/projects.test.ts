import { describe, expect, it } from "vitest";
import { PROJECT_SLUGS, isProjectKey, projectKeyFromPath } from "./projects";

describe("case study deep links", () => {
  it("knows the published case studies", () => {
    expect(PROJECT_SLUGS).toEqual(expect.arrayContaining(["headup", "carvertise"]));
    expect(isProjectKey("headup")).toBe(true);
    expect(isProjectKey("nope")).toBe(false);
    // Must not treat inherited object keys as projects.
    expect(isProjectKey("toString")).toBe(false);
  });

  it("reads the project from /projects/<slug>, with or without a trailing slash", () => {
    expect(projectKeyFromPath("/projects/headup")).toBe("headup");
    expect(projectKeyFromPath("/projects/carvertise/")).toBe("carvertise");
  });

  it("returns null for anything that isn't a known case study URL", () => {
    expect(projectKeyFromPath("/")).toBeNull();
    expect(projectKeyFromPath("/projects/unknown")).toBeNull();
    expect(projectKeyFromPath("/projects/headup/extra")).toBeNull();
    expect(projectKeyFromPath("/other/headup")).toBeNull();
  });
});
