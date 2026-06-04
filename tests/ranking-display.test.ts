import { describe, expect, it } from "vitest";
import { getRankingHeaders, getRankingValues } from "../src/lib/ranking-display";

describe("ranking display", () => {
  it("uses column headers for labels instead of repeating labels inside each row", () => {
    expect(getRankingHeaders("growth")).toEqual(["日增", "周增"]);
    expect(getRankingHeaders("stars")).toEqual(["日增", "总数"]);
  });

  it("formats row values without inline daily or weekly labels", () => {
    const repo = {
      stars: 86340,
      metrics: {
        starsAdded1d: 220,
        starsAdded7d: 460
      }
    };

    expect(getRankingValues(repo, "growth")).toEqual(["+220", "+460"]);
    expect(getRankingValues(repo, "stars")).toEqual(["+220", "86,340"]);
  });
});
