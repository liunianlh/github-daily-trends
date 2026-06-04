export type RankingMode = "growth" | "stars";

export interface RankingValueSource {
  stars: number;
  metrics: {
    starsAdded1d: number;
    starsAdded7d: number;
  };
}

export function getRankingHeaders(mode: RankingMode): [string, string] {
  return mode === "stars" ? ["日增", "总数"] : ["日增", "周增"];
}

export function getRankingValues(source: RankingValueSource, mode: RankingMode): [string, string] {
  const first = `+${source.metrics.starsAdded1d}`;
  const second = mode === "stars" ? source.stars.toLocaleString("en-US") : `+${source.metrics.starsAdded7d}`;

  return [first, second];
}

