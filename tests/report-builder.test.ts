import { describe, expect, it } from "vitest";
import { buildDailyReportFromRepositories } from "../src/lib/report-builder";
import type { GithubRepository } from "../src/lib/github";
import type { RepositoryMetric } from "../src/lib/types";

describe("buildDailyReportFromRepositories", () => {
  it("builds rankings and AI column from collected repositories instead of mock data", () => {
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
      },
      {
        githubId: 11,
        owner: "real",
        name: "llm-ui",
        fullName: "real/llm-ui",
        htmlUrl: "https://github.com/real/llm-ui",
        description: "LLM UI components",
        primaryLanguage: "TypeScript",
        topics: ["llm"],
        stars: 9000,
        forks: 180,
        openIssues: 21,
        sourceType: "ai_keyword",
        categories: ["ai_llm"]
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
      },
      {
        repositoryId: 102,
        metricDate: "2026-06-02",
        starsToday: 9000,
        starsAdded1d: 20,
        starsAdded7d: 200,
        starsAdded30d: 900
      }
    ];

    const report = buildDailyReportFromRepositories({
      dataDate: "2026-06-02",
      generatedAt: "2026-06-02T08:00:00.000Z",
      repositories,
      repositoryIdsByGithubId: new Map([
        [10, 101],
        [11, 102]
      ]),
      metrics,
      archiveDates: ["2026-06-02"]
    });

    expect(report.status).toBe("published");
    expect(report.growthRanking.map((repo) => repo.fullName)).toEqual(["real/agent-kit", "real/llm-ui"]);
    expect(report.topStarRanking.map((repo) => repo.fullName)).toEqual(["real/llm-ui", "real/agent-kit"]);
    expect(report.aiColumn.aiProjects.map((repo) => repo.fullName)).toEqual(["real/llm-ui"]);
    expect(report.aiColumn.skillProjects.map((repo) => repo.fullName)).toEqual(["real/agent-kit"]);
    expect(report.summary.metrics.find((item) => item.label === "收录项目")?.value).toBe("2");
  });
});

