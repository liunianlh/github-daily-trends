import type { CategoryId } from "./types";

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  ai_llm: "AI / LLM",
  agent_automation: "Agent / Automation",
  mcp_tools: "MCP / Tools",
  skills_prompt_workflow: "Skills / Prompt / Workflow",
  devtools_cli_ide: "DevTools / CLI / IDE"
};

export const CATEGORY_DESCRIPTIONS: Record<CategoryId, string> = {
  ai_llm: "大模型应用、推理框架、AI 基础设施与模型工具。",
  agent_automation: "能自动执行任务、串联工具或辅助开发流程的 Agent 与自动化项目。",
  mcp_tools: "围绕 MCP 协议、工具调用和上下文连接的项目。",
  skills_prompt_workflow: "提示词、技能、工作流编排和可复用能力资产。",
  devtools_cli_ide: "CLI、IDE、开发者平台和工程效率工具。"
};

export function getCategoryLabel(category: CategoryId): string {
  return CATEGORY_LABELS[category];
}

