import Link from "next/link";
import { getCategoryLabel } from "@/lib/categories";
import { getRankingHeaders, getRankingValues } from "@/lib/ranking-display";
import type { CategoryMetric, RepositorySummary } from "@/lib/types";

export function MetricGrid({
  metrics
}: {
  metrics: Array<{ label: string; value: string; detail: string }>;
}) {
  return (
    <div className="metric-grid">
      {metrics.map((metric) => (
        <div className="metric" key={metric.label}>
          <span className="metric-value">{metric.value}</span>
          <span className="metric-label">{metric.label}</span>
          <span className="metric-detail">{metric.detail}</span>
        </div>
      ))}
    </div>
  );
}

export function RepoCard({ repo }: { repo: RepositorySummary }) {
  return (
    <Link className="repo-card" href={`/projects/${repo.owner}/${repo.name}`}>
      <div className="repo-top">
        <div>
          <div className="repo-name">{repo.fullName}</div>
          <div className="repo-meta">
            {repo.primaryLanguage ?? "Unknown"} · {repo.stars.toLocaleString()} Star · 7 日 +{repo.metrics.starsAdded7d}
          </div>
        </div>
        <span className="tag">+{repo.metrics.starsAdded1d}/日</span>
      </div>
      <p className="repo-description">{repo.descriptionZh}</p>
      <div className="tag-row">
        {repo.categories.map((category) => (
          <span className="tag" key={category}>
            {getCategoryLabel(category)}
          </span>
        ))}
      </div>
    </Link>
  );
}

export function RankingList({ repos, mode }: { repos: RepositorySummary[]; mode: "growth" | "stars" }) {
  const headers = getRankingHeaders(mode);

  return (
    <div className="rank-list">
      <div className="rank-row rank-header" aria-hidden="true">
        <span />
        <span />
        <span className="rank-stat">{headers[0]}</span>
        <span className="rank-stat">{headers[1]}</span>
      </div>
      {repos.map((repo, index) => (
        <RankingRow index={index} mode={mode} repo={repo} key={repo.fullName} />
      ))}
    </div>
  );
}

function RankingRow({
  index,
  mode,
  repo
}: {
  index: number;
  mode: "growth" | "stars";
  repo: RepositorySummary;
}) {
  const values = getRankingValues(repo, mode);

  return (
    <Link className="rank-row" href={`/projects/${repo.owner}/${repo.name}`}>
      <span className="rank-no">{String(index + 1).padStart(2, "0")}</span>
      <span>
        <span className="rank-name">{repo.fullName}</span>
        <br />
        <span className="repo-meta">{repo.descriptionZh}</span>
      </span>
      <span className="rank-stat">{values[0]}</span>
      <span className="rank-stat">{values[1]}</span>
    </Link>
  );
}

export function TrendBars({ trends, range }: { trends: CategoryMetric[]; range: "7d" | "30d" }) {
  const values = trends.map((trend) =>
    range === "30d" ? trend.starsAdded30dTotal : trend.starsAdded7dTotal
  );
  const max = Math.max(...values, 1);

  return (
    <div className="trend-bars">
      {trends.map((trend) => {
        const value = range === "30d" ? trend.starsAdded30dTotal : trend.starsAdded7dTotal;
        return (
          <div className="trend-row" key={trend.category}>
            <Link className="rank-name" href={`/trends?category=${trend.category}&range=${range}`}>
              {getCategoryLabel(trend.category)}
            </Link>
            <div className="bar-shell" aria-hidden="true">
              <div className="bar-fill" style={{ width: `${Math.max(8, Math.round((value / max) * 100))}%` }} />
            </div>
            <span className="rank-stat">+{value}</span>
          </div>
        );
      })}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  detail,
  href,
  linkText
}: {
  eyebrow?: string;
  title: string;
  detail?: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="section-header">
      <div>
        {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
        <h2>{title}</h2>
        {detail ? <p className="section-kicker">{detail}</p> : null}
      </div>
      {href && linkText ? (
        <Link className="pill-link" href={href}>
          {linkText}
        </Link>
      ) : null}
    </div>
  );
}
