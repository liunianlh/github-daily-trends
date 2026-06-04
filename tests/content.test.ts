import { describe, expect, it } from "vitest";
import {
  buildChineseProjectDescription,
  buildRecommendationReason,
  formatChineseDescription
} from "../src/lib/content";

describe("formatChineseDescription", () => {
  it("uses a clear Chinese placeholder when the source description is empty", () => {
    expect(formatChineseDescription("")).toBe("暂无项目介绍");
    expect(formatChineseDescription(null)).toBe("暂无项目介绍");
  });
});

describe("buildChineseProjectDescription", () => {
  it("keeps source descriptions that are already Chinese", () => {
    expect(
      buildChineseProjectDescription({
        description: "用于编排本地开发代理和自动化工作流。",
        categories: ["agent_automation"],
        primaryLanguage: "TypeScript"
      })
    ).toBe("用于编排本地开发代理和自动化工作流。");
  });

  it("replaces English source descriptions with a Chinese category summary", () => {
    const description = buildChineseProjectDescription({
      description: "The agent that grows with you",
      categories: ["ai_llm"],
      primaryLanguage: "Python"
    });

    expect(description).not.toContain("The agent that grows with you");
    expect(description).toContain("聚焦大模型应用、推理框架");
    expect(description).toContain("主要使用 Python");
  });

  it("removes trailing English translations from mixed descriptions", () => {
    const description = buildChineseProjectDescription({
      description: "利用AI大模型，一键生成高清短视频 Generate short videos with one click using AI LLM.",
      categories: ["ai_llm"],
      primaryLanguage: "Python"
    });

    expect(description).toBe("利用AI大模型，一键生成高清短视频。");
    expect(description).not.toContain("Generate short videos");
  });
});

describe("buildRecommendationReason", () => {
  it("explains both use case and why the project is worth watching", () => {
    const reason = buildRecommendationReason({
      name: "agent-workbench",
      descriptionZh: "用于编排本地开发代理和自动化工作流。",
      categories: ["agent_automation"],
      starsAdded1d: 120,
      starsAdded7d: 420
    });

    expect(reason).toContain("适合");
    expect(reason).toContain("关注");
    expect(reason).toContain("能自动执行任务、串联工具或辅助开发流程");
    expect(reason).toContain("近 7 日可观测新增 420 星标");
  });

  it("falls back to daily growth when weekly growth is not observable yet", () => {
    const reason = buildRecommendationReason({
      name: "agent-workbench",
      descriptionZh: "用于编排本地开发代理和自动化工作流。",
      categories: ["agent_automation"],
      starsAdded1d: 120,
      starsAdded7d: 0
    });

    expect(reason).toContain("今日新增 120 星标");
  });

  it("does not include the raw English repository description", () => {
    const reason = buildRecommendationReason({
      name: "hermes-agent",
      descriptionZh: "The agent that grows with you",
      categories: ["ai_llm"],
      starsAdded1d: 120,
      starsAdded7d: 420
    });

    expect(reason).not.toContain("The agent that grows with you");
    expect(reason).toContain("大模型应用、推理框架");
  });
});
