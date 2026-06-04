import { describe, expect, it } from "vitest";
import { aggregateCategoryMetrics, calculateRepositoryMetrics } from "../src/lib/metrics";

describe("calculateRepositoryMetrics", () => {
  it("calculates 1d, 7d, and 30d star growth from historical snapshots", () => {
    const metrics = calculateRepositoryMetrics({
      repositoryId: 1,
      metricDate: "2026-06-02",
      snapshots: [
        { repositoryId: 1, snapshotDate: "2026-05-03", stars: 100 },
        { repositoryId: 1, snapshotDate: "2026-05-26", stars: 160 },
        { repositoryId: 1, snapshotDate: "2026-06-01", stars: 190 },
        { repositoryId: 1, snapshotDate: "2026-06-02", stars: 205 }
      ]
    });

    expect(metrics).toMatchObject({
      repositoryId: 1,
      metricDate: "2026-06-02",
      starsToday: 205,
      starsAdded1d: 15,
      starsAdded7d: 45,
      starsAdded30d: 105
    });
  });

  it("uses the earliest available snapshot when the full window is not available yet", () => {
    const metrics = calculateRepositoryMetrics({
      repositoryId: 1,
      metricDate: "2026-06-03",
      snapshots: [
        { repositoryId: 1, snapshotDate: "2026-06-02", stars: 176449 },
        { repositoryId: 1, snapshotDate: "2026-06-03", stars: 177485 }
      ]
    });

    expect(metrics).toMatchObject({
      starsAdded1d: 1036,
      starsAdded7d: 1036,
      starsAdded30d: 1036
    });
  });
});

describe("aggregateCategoryMetrics", () => {
  it("totals growth by category and counts first-seen repositories for the metric date", () => {
    const categories = aggregateCategoryMetrics({
      metricDate: "2026-06-02",
      repositories: [
        { repositoryId: 1, categories: ["ai_llm"], firstSeenAt: "2026-06-02" },
        { repositoryId: 2, categories: ["ai_llm", "agent_automation"], firstSeenAt: "2026-05-28" }
      ],
      metrics: [
        { repositoryId: 1, metricDate: "2026-06-02", starsToday: 205, starsAdded1d: 15, starsAdded7d: 45, starsAdded30d: 105 },
        { repositoryId: 2, metricDate: "2026-06-02", starsToday: 900, starsAdded1d: 30, starsAdded7d: 90, starsAdded30d: 300 }
      ]
    });

    expect(categories.find((item) => item.category === "ai_llm")).toMatchObject({
      starsAdded1dTotal: 45,
      starsAdded7dTotal: 135,
      starsAdded30dTotal: 405,
      repositoryCount: 2,
      newEntryCount: 1,
      rankToday: 1
    });
    expect(categories.find((item) => item.category === "agent_automation")).toMatchObject({
      starsAdded1dTotal: 30,
      repositoryCount: 1,
      newEntryCount: 0,
      rankToday: 2
    });
  });
});
