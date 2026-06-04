import { describe, expect, it } from "vitest";
import { getLatestDailyReport, getProjectBySlug } from "../src/lib/data-access";

describe("mock data fallback", () => {
  it("returns a published daily report when no database is configured", async () => {
    const report = await getLatestDailyReport({ dataSource: "mock" });

    expect(report.status).toBe("published");
    expect(report.dataDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(report.growthRanking.length).toBeGreaterThan(0);
  });

  it("finds a project by owner and repository name from fallback data", async () => {
    const project = await getProjectBySlug("modelcontextprotocol", "servers", { dataSource: "mock" });

    expect(project?.fullName).toBe("modelcontextprotocol/servers");
    expect(project?.metrics.starsAdded7d).toBeGreaterThan(0);
  });
});
