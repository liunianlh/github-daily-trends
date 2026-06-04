import { getLatestDailyReport } from "@/lib/data-access";
import { RepoCard, SectionHeader } from "../ui";

export default async function AiColumnPage() {
  const report = await getLatestDailyReport();

  return (
    <main className="page">
      <section className="headline-panel">
        <div className="eyebrow">AI Column · {report.dataDate}</div>
        <h1>AI、Agent 与 Skills 能力雷达</h1>
        <p className="lead">{report.aiColumn.observation}</p>
      </section>

      <section className="section">
        <SectionHeader
          title="AI 项目推荐"
          detail="优先选择日增长、7 日增长表现突出的 AI / LLM 相关项目。"
        />
        <div className="repo-grid">
          {report.aiColumn.aiProjects.map((repo) => (
            <RepoCard repo={repo} key={repo.fullName} />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader
          title="Skills / Agent 能力推荐"
          detail="覆盖 Agent、MCP、Prompt、Workflow、CLI 和 IDE 等可执行能力方向。"
        />
        <div className="repo-grid">
          {report.aiColumn.skillProjects.map((repo) => (
            <RepoCard repo={repo} key={repo.fullName} />
          ))}
        </div>
      </section>
    </main>
  );
}

