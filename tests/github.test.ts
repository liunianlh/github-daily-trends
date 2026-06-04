import { describe, expect, it } from "vitest";
import { normalizeGithubDescription } from "../src/lib/github";

describe("normalizeGithubDescription", () => {
  it("returns null for empty descriptions", () => {
    expect(normalizeGithubDescription(" \n\t ")).toBeNull();
  });

  it("normalizes whitespace and caps abnormal descriptions", () => {
    const description = `  ${"AI ".repeat(300)}  `;
    const normalized = normalizeGithubDescription(description);

    expect(normalized).toHaveLength(500);
    expect(normalized).toContain("AI AI");
    expect(normalized?.endsWith("...")).toBe(true);
  });
});
