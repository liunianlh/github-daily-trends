import { notFound } from "next/navigation";
import { getCategoryLabel } from "@/lib/categories";
import { getProjectBySlug } from "@/lib/data-access";
import { SectionHeader } from "../../../ui";

export default async function ProjectPage({
  params
}: {
  params: Promise<{ owner: string; repo: string }>;
}) {
  const { owner, repo } = await params;
  const project = await getProjectBySlug(owner, repo);

  if (!project) {
    notFound();
  }

  const maxStars = Math.max(...project.snapshots.map((snapshot) => snapshot.stars), 1);

  return (
    <main className="page">
      <section className="project-header">
        <div className="headline-panel">
          <div className="eyebrow">Project Detail</div>
          <h1>{project.fullName}</h1>
          <p className="lead">{project.descriptionZh}</p>
          <div className="tag-row">
            {project.categories.map((category) => (
              <span className="tag" key={category}>
                {getCategoryLabel(category)}
              </span>
            ))}
          </div>
        </div>
        <aside className="dark-panel">
          <span className="date-chip">当前 Star</span>
          <div>
            <strong>{project.stars.toLocaleString()}</strong>
            <span>
              日增 +{project.metrics.starsAdded1d} · 7 日 +{project.metrics.starsAdded7d} · 30 日 +
              {project.metrics.starsAdded30d}
            </span>
          </div>
          <a className="pill-link" href={project.htmlUrl} rel="noreferrer" target="_blank">
            打开 GitHub
          </a>
        </aside>
      </section>

      <section className="section">
        <SectionHeader title="推荐理由" />
        <p className="lead">{project.recommendationReason}</p>
      </section>

      <section className="section">
        <SectionHeader title="仓库信息" />
        <div className="table-panel">
          <table>
            <tbody>
              <tr>
                <th>Owner</th>
                <td>{project.owner}</td>
              </tr>
              <tr>
                <th>语言</th>
                <td>{project.primaryLanguage ?? "Unknown"}</td>
              </tr>
              <tr>
                <th>Fork</th>
                <td>{project.forks.toLocaleString()}</td>
              </tr>
              <tr>
                <th>Open Issues</th>
                <td>{project.openIssues.toLocaleString()}</td>
              </tr>
              <tr>
                <th>原始描述</th>
                <td>{project.description ?? "暂无项目介绍"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <SectionHeader title="历史 Star 趋势" detail="第一版用最近采样点展示趋势，后续可扩展为交互式折线图。" />
        <div className="sparkline" aria-label="历史 Star 趋势">
          {project.snapshots.map((snapshot) => (
            <div
              className="sparkline-bar"
              key={snapshot.snapshotDate}
              style={{ height: `${Math.max(10, Math.round((snapshot.stars / maxStars) * 100))}%` }}
              title={`${snapshot.snapshotDate}: ${snapshot.stars} Star`}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
