import type {
  CategoryMetric,
  RepositoryCategoryInput,
  RepositoryMetric,
  RepositorySnapshot
} from "./types";

interface CalculateRepositoryMetricsInput {
  repositoryId: number;
  metricDate: string;
  snapshots: RepositorySnapshot[];
}

interface AggregateCategoryMetricsInput {
  metricDate: string;
  repositories: RepositoryCategoryInput[];
  metrics: RepositoryMetric[];
}

export function calculateRepositoryMetrics(input: CalculateRepositoryMetricsInput): RepositoryMetric {
  const snapshots = input.snapshots
    .filter((snapshot) => snapshot.repositoryId === input.repositoryId)
    .sort((a, b) => a.snapshotDate.localeCompare(b.snapshotDate));

  const current = findSnapshotOnOrBefore(snapshots, input.metricDate);
  const currentStars = current?.stars ?? 0;

  return {
    repositoryId: input.repositoryId,
    metricDate: input.metricDate,
    starsToday: currentStars,
    starsAdded1d: currentStars - starsAt(snapshots, daysBefore(input.metricDate, 1), currentStars),
    starsAdded7d: currentStars - starsAt(snapshots, daysBefore(input.metricDate, 7), currentStars),
    starsAdded30d: currentStars - starsAt(snapshots, daysBefore(input.metricDate, 30), currentStars),
    rankGrowth1d: null,
    rankGrowth7d: null,
    rankGrowth30d: null
  };
}

export function aggregateCategoryMetrics(input: AggregateCategoryMetricsInput): CategoryMetric[] {
  const metricsByRepository = new Map(input.metrics.map((metric) => [metric.repositoryId, metric]));
  const categoryMap = new Map<string, CategoryMetric>();

  for (const repository of input.repositories) {
    const metric = metricsByRepository.get(repository.repositoryId);
    if (!metric) {
      continue;
    }

    for (const category of repository.categories) {
      const current = categoryMap.get(category) ?? {
        category,
        metricDate: input.metricDate,
        starsAdded1dTotal: 0,
        starsAdded7dTotal: 0,
        starsAdded30dTotal: 0,
        repositoryCount: 0,
        newEntryCount: 0,
        rankToday: 0,
        rankChange1d: 0
      };

      current.starsAdded1dTotal += metric.starsAdded1d;
      current.starsAdded7dTotal += metric.starsAdded7d;
      current.starsAdded30dTotal += metric.starsAdded30d;
      current.repositoryCount += 1;
      current.newEntryCount += repository.firstSeenAt === input.metricDate ? 1 : 0;

      categoryMap.set(category, current);
    }
  }

  return Array.from(categoryMap.values())
    .sort((a, b) => {
      if (b.starsAdded7dTotal !== a.starsAdded7dTotal) {
        return b.starsAdded7dTotal - a.starsAdded7dTotal;
      }
      return b.starsAdded1dTotal - a.starsAdded1dTotal;
    })
    .map((metric, index) => ({
      ...metric,
      rankToday: index + 1
    }));
}

function starsAt(snapshots: RepositorySnapshot[], targetDate: string, fallbackStars: number): number {
  return findSnapshotOnOrBefore(snapshots, targetDate)?.stars ?? snapshots[0]?.stars ?? fallbackStars;
}

function findSnapshotOnOrBefore(
  snapshots: RepositorySnapshot[],
  targetDate: string
): RepositorySnapshot | undefined {
  return snapshots
    .filter((snapshot) => snapshot.snapshotDate <= targetDate)
    .sort((a, b) => b.snapshotDate.localeCompare(a.snapshotDate))[0];
}

function daysBefore(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() - days);
  return value.toISOString().slice(0, 10);
}
