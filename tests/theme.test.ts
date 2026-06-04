import { describe, expect, it } from "vitest";
import { getAppliedTheme, isThemeMode } from "../src/lib/theme";

describe("theme helpers", () => {
  it("accepts only the supported theme modes", () => {
    expect(isThemeMode("light")).toBe(true);
    expect(isThemeMode("system")).toBe(true);
    expect(isThemeMode("dark")).toBe(true);
    expect(isThemeMode("blue")).toBe(false);
  });

  it("maps system mode to no forced data-theme value", () => {
    expect(getAppliedTheme("system")).toBe(null);
    expect(getAppliedTheme("light")).toBe("light");
    expect(getAppliedTheme("dark")).toBe("dark");
  });
});
