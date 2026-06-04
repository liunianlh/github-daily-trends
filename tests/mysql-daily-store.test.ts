import { describe, expect, it, vi } from "vitest";
import { createMysqlDailyStore } from "../src/lib/mysql-daily-store";
import type { GithubRepository } from "../src/lib/github";
import type { QueryRows } from "../src/lib/mysql-daily-store";
import { mockDailyReport } from "../src/lib/mock-data";

describe("MysqlDailyStore", () => {
  it("persists repositories and calculates metrics from stored snapshots", async () => {
    const writes: Array<{ sql: string; values: unknown[] }> = [];
    const executeWrite = vi.fn(async (sql: string, values: unknown[] = []) => {
      writes.push({ sql, values });
      return { insertId: sql.includes("repositories") ? 101 : 0 };
    });
    const queryRows: QueryRows = async <T,>(sql: string): Promise<T[]> => {
      if (sql.includes("from repo_snapshots")) {
        return [
          { repository_id: 101, snapshot_date: "2026-06-01", stars: 100 },
          { repository_id: 101, snapshot_date: "2026-06-02", stars: 150 }
        ] as T[];
      }

      return [];
    };
    const store = createMysqlDailyStore({ executeWrite, queryRows });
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
        stars: 150,
        forks: 12,
        openIssues: 3,
        sourceType: "agent_keyword",
        categories: ["agent_automation"]
      }
    ];

    const result = await store.saveRepositories(repositories, "2026-06-02");

    expect(result.repositoryIdsByGithubId.get(10)).toBe(101);
    expect(result.metrics[0]).toMatchObject({
      repositoryId: 101,
      starsToday: 150,
      starsAdded1d: 50
    });
    expect(result.categoryMetrics[0]).toMatchObject({
      category: "agent_automation",
      starsAdded1dTotal: 50
    });
    expect(writes.some((write) => write.sql.includes("insert into repositories"))).toBe(true);
    expect(writes.some((write) => write.sql.includes("insert into repo_snapshots"))).toBe(true);
    expect(writes.some((write) => write.sql.includes("insert into repo_metrics"))).toBe(true);
  });

  it("serializes ISO report timestamps for MySQL datetime columns", async () => {
    const writes: Array<{ sql: string; values: unknown[] }> = [];
    const executeWrite = vi.fn(async (sql: string, values: unknown[] = []) => {
      writes.push({ sql, values });
      return { insertId: 0 };
    });
    const store = createMysqlDailyStore({ executeWrite });

    await store.saveDailyReport({
      ...mockDailyReport,
      generatedAt: "2026-06-02T08:00:00.000Z",
      publishedAt: "2026-06-02T08:10:05.000Z"
    });

    expect(writes[0].values.at(-2)).toBe("2026-06-02 08:00:00");
    expect(writes[0].values.at(-1)).toBe("2026-06-02 08:10:05");
  });
});
