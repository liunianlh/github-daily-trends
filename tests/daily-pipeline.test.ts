import { describe, expect, it, vi } from "vitest";
import { runCollectedRepositoryPipeline } from "../src/lib/daily-pipeline";
import type { GithubRepository } from "../src/lib/github";
import type { CategoryMetric, RepositoryMetric } from "../src/lib/types";

describe("runCollectedRepositoryPipeline", () => {
  it("persists collected repositories, category metrics, and a report built from real collected data", async () => {
    const repositories: GithubRepository[] = [
      {
        githubId: 10,
        owner: "real",
        name: "agent-kit",
        fullName: "real/agent-kit",
        htmlUrl: "https://github.com/real/agent-kit",
        description: "Agent toolkit",
        primaryLanguage: "TypeScript",
        topics: ["agent"],
        stars: 1200,
        forks: 50,
        openIssues: 8,
        sourceType: "agent_keyword",
        categories: ["agent_automation"]
      }
    ];

    const metrics: RepositoryMetric[] = [
      {
        repositoryId: 101,
        metricDate: "2026-06-02",
        starsToday: 1200,
        starsAdded1d: 80,
        starsAdded7d: 240,
        starsAdded30d: 600
      }
    ];

    const categoryMetrics: CategoryMetric[] = [
      {
        category: "agent_automation",
        metricDate: "2026-06-02",
        starsAdded1dTotal: 80,
        starsAdded7dTotal: 240,
        starsAdded30dTotal: 600,
        repositoryCount: 1,
        newEntryCount: 1,
        rankToday: 1,
        rankChange1d: 0
      }
    ];

    const store = {
      saveRepositories: vi.fn().mockResolvedValue({
        repositoryIdsByGithubId: new Map([[10, 101]]),
        metrics,
        categoryMetrics
      }),
      saveCategoryMetrics: vi.fn().mockResolvedValue(undefined),
      saveDailyReport: vi.fn().mockResolvedValue(undefined),
      getArchiveDates: vi.fn().mockResolvedValue(["2026-06-02"])
    };

    const result = await runCollectedRepositoryPipeline({
      repositories,
      dataDate: "2026-06-02",
      generatedAt: "2026-06-02T08:00:00.000Z",
      store
    });

    expect(store.saveRepositories).toHaveBeenCalledWith(repositories, "2026-06-02");
    expect(store.saveCategoryMetrics).toHaveBeenCalledWith(categoryMetrics);
    expect(store.saveDailyReport).toHaveBeenCalledWith(result.report);
    expect(result.report.growthRanking[0]?.fullName).toBe("real/agent-kit");
    expect(result.persisted).toBe(true);
  });
});
