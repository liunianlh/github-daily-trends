# GitHub 开源日报与趋势网站需求文档

日期：2026-06-02

## 1. 项目概述

本项目要建设一个可公开访问的 GitHub 开源日报网站，面向中文读者每天自动发布 GitHub 热门项目、增长最快项目、AI 项目推荐、Skills / Agent 能力推荐，以及 AI + 开发者工具方向的分类趋势。

网站不是单纯的排行榜，而是一个“日报 + 趋势雷达”产品：既能让普通读者快速知道今天值得关注什么，也能让深度用户通过趋势页查看哪些技术方向正在升温。

## 2. 产品定位

产品定位：面向中文用户的 GitHub 开源日报与趋势雷达。

核心价值：

- 每天自动发现 GitHub 上热门和增长最快的开源项目。
- 用中文解释项目是什么、为什么值得关注。
- 重点突出 AI、Agent、MCP、Skills、Prompt、Workflow、DevTools、CLI、IDE 等方向。
- 通过分类趋势帮助读者判断哪些技术方向正在升温。
- 提供历史归档和项目详情，支持持续追踪。

## 3. 目标用户

第一版面向公开访问用户，不需要登录。

主要用户：

- 普通开发者：每天快速浏览 GitHub 新热点。
- 技术内容创作者：获取可转发、可引用的中文开源日报内容。
- 技术负责人：观察 AI 和开发者工具生态趋势。
- 开源项目关注者：追踪项目增长、排名变化和分类趋势。

## 4. 第一版目标

第一版需要完成一个可上线、可每日自动更新的网站。

必须实现：

- 首页 / 今日日报。
- AI 专栏。
- 趋势页。
- 历史归档。
- 项目详情页。
- 每日自动抓取 GitHub 数据。
- MySQL 长期存储。
- 日增长、7 日增长、30 日增长计算。
- 分类趋势聚合。
- 中文项目介绍、推荐理由和日报摘要。
- 自有服务器部署。

第一版不做：

- 用户登录和账号系统。
- 邮件订阅、RSS、消息推送。
- 人工审核发布流程。
- 复杂后台编辑器。
- 完整 BI 式自定义报表。
- 全技术领域大而全分类。
- 闭源 SaaS 收录。

## 5. 页面需求

### 5.1 首页 / 今日日报

首页是网站主入口，展示最新一天的日报内容。

首页需要包含：

- 今日趋势摘要。
- 今日关键指标。
- AI 项目推荐。
- Skills / Agent 能力推荐。
- 分类趋势简版。
- 每日增长榜 Top 10。
- 总 Star 榜入口。
- 历史日报入口。

首页信息优先级：

1. 今日趋势摘要。
2. AI 专栏。
3. 分类趋势简版。
4. 每日增长榜。
5. 总 Star 榜入口。
6. 历史归档入口。

首页设计原则：

- 顶部先给结论，适合快速阅读和转发。
- AI 专栏放在首屏附近，作为网站特色。
- 增长榜优先于总 Star 榜，因为增长更能体现“今天发生了什么”。
- 总 Star 前 100 不在首页完整铺开，只展示入口或 Top 10。

### 5.2 AI 专栏

AI 专栏是网站的重点特色模块。

内容分为两部分：

- AI 项目推荐。
- Skills / Agent 能力推荐。

候选池关键词包括：

- AI / LLM。
- Agent / Automation。
- MCP / Tools。
- Skills / Prompt / Workflow。
- DevTools / CLI / IDE。

每个推荐项需要展示：

- 项目名。
- GitHub 链接。
- 当前 Star。
- Star 增长。
- 中文介绍。
- 推荐理由。
- 所属标签。

推荐逻辑：

- 优先选择日增长、7 日增长表现突出的项目。
- 优先选择新进入候选池的项目。
- GitHub 原始描述为空的项目可以进入榜单，但不优先进入推荐位。
- 推荐理由需要说明用途、亮点、适合谁关注。

### 5.3 趋势页

趋势页是小型数据面板，用于展示 AI + 开发者工具生态的分类趋势。

趋势页需要支持：

- 7 天 / 30 天切换。
- 分类筛选。
- 分类热度趋势图。
- 分类排行榜。
- 选中分类下的项目列表。
- 中文趋势解释。

分类范围：

- AI / LLM。
- Agent / Automation。
- MCP / Tools。
- Skills / Prompt / Workflow。
- DevTools / CLI / IDE。

核心指标：

- 分类 Star 增长：分类下项目在 1 / 7 / 30 天内新增 Star 合计。
- 分类候选项目数：分类当天进入候选池的项目数量。
- 新进项目数：当天首次进入候选池或分类榜的项目数量。
- 分类排名变化：分类热度排名相对前一天的变化。

### 5.4 历史归档

历史归档按日期展示每日生成的日报。

每个日期页面需要包含：

- 当日趋势摘要。
- 当日 AI 专栏。
- 当日增长榜。
- 当日总 Star 榜入口。
- 当日分类趋势摘要。

### 5.5 项目详情页

项目详情页用于追踪单个 GitHub 仓库。

需要展示：

- 项目名。
- GitHub 链接。
- Owner。
- 当前 Star。
- 原始描述。
- 中文介绍。
- 推荐理由。
- 所属分类。
- 日增长。
- 7 日增长。
- 30 日增长。
- 历史 Star 趋势。

## 6. 数据来源需求

第一版数据来自 GitHub。

抓取范围：

- GitHub 总 Star Top 100。
- AI / LLM 关键词候选池。
- Agent / Automation 关键词候选池。
- MCP / Tools 关键词候选池。
- Skills / Prompt / Workflow 关键词候选池。
- DevTools / CLI / IDE 关键词候选池。

需要抓取的字段：

- GitHub 仓库 ID。
- Owner。
- 仓库名。
- full_name。
- GitHub 链接。
- Star 数。
- Fork 数。
- Open Issues 数。
- 主要语言。
- 原始 description。
- Topics。
- 抓取日期。
- 数据来源类型。

## 7. MySQL 数据存储需求

第一版必须使用 MySQL 作为核心长期存储。MySQL 部署在用户自己的服务器上。

建议数据表：

### 7.1 repositories

存储仓库基础信息。

字段：

- id。
- github_id。
- owner。
- name。
- full_name。
- html_url。
- description。
- description_zh。
- primary_language。
- topics。
- first_seen_at。
- last_seen_at。
- created_at。
- updated_at。

### 7.2 repo_snapshots

存储每日仓库快照。

字段：

- id。
- repository_id。
- snapshot_date。
- stars。
- forks。
- open_issues。
- rank_global。
- source_type。
- created_at。

source_type 示例：

- top100。
- ai_keyword。
- skills_keyword。
- devtools_keyword。

### 7.3 repo_categories

存储仓库分类标签。

字段：

- id。
- repository_id。
- category。
- confidence。
- reason。
- created_at。
- updated_at。

category 可选值：

- ai_llm。
- agent_automation。
- mcp_tools。
- skills_prompt_workflow。
- devtools_cli_ide。

### 7.4 repo_metrics

存储项目增长指标。

字段：

- id。
- repository_id。
- metric_date。
- stars_today。
- stars_added_1d。
- stars_added_7d。
- stars_added_30d。
- rank_growth_1d。
- rank_growth_7d。
- rank_growth_30d。
- created_at。

### 7.5 category_metrics

存储分类趋势聚合指标。

字段：

- id。
- category。
- metric_date。
- stars_added_1d_total。
- stars_added_7d_total。
- stars_added_30d_total。
- repository_count。
- new_entry_count。
- rank_today。
- rank_change_1d。
- created_at。

### 7.6 daily_reports

存储每日中文日报内容。

字段：

- id。
- report_date。
- title。
- summary_json。
- ai_column_json。
- trend_insights_json。
- top_growth_repo_ids。
- top_star_repo_ids。
- status。
- generated_at。
- published_at。

status 可选值：

- generated。
- published。
- failed。

## 8. 每日自动发布流程

系统每天自动运行一次任务，不走人工审核。

流程：

1. 抓取 GitHub 总 Star Top 100。
2. 抓取 AI / Skills / DevTools 关键词候选池。
3. 将仓库基础信息写入或更新到 repositories。
4. 写入当日 repo_snapshots。
5. 根据历史快照计算 repo_metrics。
6. 根据分类和项目指标计算 category_metrics。
7. 生成中文介绍、推荐理由、今日摘要和趋势解释。
8. 写入 daily_reports。
9. 将当日报告标记为 published。
10. 网站读取最新 published 报告并展示。

失败处理：

- GitHub 抓取失败时，不覆盖已有日报。
- AI 内容生成失败时，仍可发布基础榜单和已有中文介绍。
- 分类置信度低的项目不进入首页重点推荐位。
- 每日任务失败时，网站继续展示最近一次成功发布的日报。
- 页面需要显示当前展示内容的数据日期。

## 9. 技术要求

技术栈：

- Next.js。
- Node.js。
- MySQL。

部署要求：

- 网站部署在用户自己的服务器上。
- MySQL 部署在同一台服务器或同一内网环境。
- 定时任务在服务器上运行。
- 后端 API 读取 MySQL。
- 前端页面通过 API 或服务端渲染读取数据。

建议模块：

- Web 页面模块：负责首页、AI 专栏、趋势页、历史页、项目详情页。
- API 模块：负责读取日报、榜单、趋势和项目详情数据。
- Collector 模块：负责 GitHub 数据抓取。
- Metrics 模块：负责增长和分类趋势计算。
- Content 模块：负责中文介绍、推荐理由和日报摘要生成。
- Scheduler 模块：负责每日自动任务。
- Database 模块：负责 MySQL 连接、查询和迁移。

## 10. API 需求

第一版 API 只覆盖页面所需数据。

建议接口：

- `GET /api/daily/latest`：获取最新日报。
- `GET /api/daily/:date`：获取指定日期日报。
- `GET /api/rankings/growth?date=YYYY-MM-DD`：获取每日增长榜。
- `GET /api/rankings/top?date=YYYY-MM-DD`：获取总 Star 榜。
- `GET /api/ai-column?date=YYYY-MM-DD`：获取 AI 专栏内容。
- `GET /api/trends/categories?range=7d|30d`：获取分类趋势。
- `GET /api/trends/category/:category`：获取分类项目列表。
- `GET /api/projects/:owner/:repo`：获取项目详情。

## 11. 中文内容生成需求

系统需要生成可发布的中文内容，而不是简单直译。

需要生成：

- 项目中文介绍。
- 项目推荐理由。
- 今日趋势摘要。
- AI 专栏观察。
- 分类趋势解释。

内容要求：

- 中文表达清晰，短句优先。
- 推荐理由要说明项目用途和关注价值。
- 避免夸大项目能力。
- 不把 Star 增长等同于项目质量。
- 对低置信度分类保持克制表述。
- 如果 GitHub 原始介绍为空，页面显示“暂无项目介绍”。

## 12. 验收标准

第一版完成后需要满足：

- 每天能自动生成并发布一份最新日报。
- MySQL 中能保存每日仓库快照和历史增长数据。
- 首页能展示今日摘要、AI 专栏、分类趋势简版、增长榜和总榜入口。
- AI 专栏能展示 AI 项目推荐和 Skills / Agent 能力推荐。
- 趋势页能展示 7 / 30 天分类趋势。
- 历史页能按日期回看日报。
- 项目详情页能展示仓库基础信息和增长趋势。
- GitHub 抓取或内容生成失败时，网站不会展示空白页面。
- 中文内容具备基本可读性和发布感。

## 13. 测试要求

数据层：

- GitHub 抓取结果能正确写入 repositories 和 repo_snapshots。
- 同一仓库多次出现时只更新基础信息，不重复创建仓库。
- 日增长、7 日增长、30 日增长计算结果与快照差值一致。
- 分类聚合指标与项目指标合计一致。

内容层：

- 中文介绍为空时显示“暂无项目介绍”。
- 推荐理由包含用途和关注价值。
- AI 内容生成失败时，daily_reports 仍能保存基础榜单内容。
- 低置信度分类不会进入首页重点推荐位。

页面层：

- 首页在有最新日报时能展示完整内容。
- 首页在当天任务失败时能回退展示最近一次成功日报。
- 趋势页能切换 7 天 / 30 天范围。
- 历史页能按日期读取日报。
- 项目详情页能展示基础信息和增长趋势。

任务层：

- 每日任务能按顺序完成抓取、入库、计算、内容生成和发布状态更新。
- 任一步失败时写入日志，并且不破坏上一份已发布日报。
- 本地或测试环境可用固定 mock 数据复现完整流水线。

## 14. 风险与约束

主要风险：

- GitHub API 限流会影响每日抓取完整性。
- GitHub Search API 的结果口径可能变化。
- Star 只能代表热度，不能代表质量。
- 自动分类可能误判，尤其是跨领域项目。
- AI 生成的推荐理由可能过泛。
- 自有服务器部署需要关注 MySQL 备份、任务日志和失败告警。

控制策略：

- 保留每日抓取和生成日志。
- 关键数据入库后再生成内容。
- 对分类结果保存置信度和原因。
- 页面始终显示数据日期。
- 失败时回退到最近一次成功日报。
- 后续根据实际使用情况再决定是否增加人工审核或后台编辑。

## 15. 后续扩展

第一版稳定后可以扩展：

- 邮件或 RSS 订阅。
- 微信公众号 / X / 微博自动发布。
- 项目收藏和关注。
- 关键词订阅。
- 更多技术分类。
- 人工编辑后台。
- 趋势异常提醒。
- 项目对比。
- 更完整的搜索能力。

