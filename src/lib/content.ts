import { CATEGORY_DESCRIPTIONS } from "./categories";
import type { CategoryId } from "./types";

export function formatChineseDescription(description: string | null | undefined): string {
  const normalized = description?.trim();
  return normalized ? normalized : "暂无项目介绍";
}

export function buildChineseProjectDescription(input: {
  description: string | null | undefined;
  categories: CategoryId[];
  primaryLanguage?: string | null;
}): string {
  const normalized = input.description?.trim();
  const chineseDescription = getChineseSourceDescription(normalized);

  if (chineseDescription) {
    return chineseDescription;
  }

  const categoryText = input.categories.map(getCategoryDescription).join("；") || "相关开源方向";
  const languageText = input.primaryLanguage ? `，主要使用 ${input.primaryLanguage}` : "";

  return `聚焦${categoryText}${languageText}。`;
}

function getChineseSourceDescription(description: string | null | undefined): string | null {
  if (!description || !/[\u4e00-\u9fff]/.test(description)) {
    return null;
  }

  const cleaned = description
    .replace(/\s+([A-Za-z][A-Za-z0-9\s,.'’"()/:;+&-]{12,}[.!?。！？]*)$/u, (match, englishTail) => {
      const englishWords = englishTail.match(/[A-Za-z]+/g) ?? [];
      return englishWords.length >= 3 ? "" : match;
    })
    .trim();

  if (!cleaned || !/[\u4e00-\u9fff]/.test(cleaned)) {
    return null;
  }

  return /[。！？.!?]$/.test(cleaned) ? cleaned.replace(/[.!?]$/, "。") : `${cleaned}。`;
}

export function buildRecommendationReason(input: {
  name: string;
  descriptionZh: string;
  categories: CategoryId[];
  starsAdded1d?: number;
  starsAdded7d: number;
}): string {
  const categoryText = input.categories.map(getCategoryDescription).join("；") || "相关开源方向";
  const growthText =
    input.starsAdded7d > 0
      ? `近 7 日可观测新增 ${input.starsAdded7d} 星标`
      : input.starsAdded1d && input.starsAdded1d > 0
        ? `今日新增 ${input.starsAdded1d} 星标`
        : "已进入今日候选池";

  return `${input.name} 聚焦${categoryText}，适合关注这个方向的开发者；${growthText}，适合继续观察社区讨论和试用热度。`;
}

function getCategoryDescription(category: CategoryId): string {
  return CATEGORY_DESCRIPTIONS[category].replace(/[。；;,.，]+$/, "");
}

export function buildTrendExplanation(categoryName: string, starsAdded7d: number, repositoryCount: number): string {
  return `${categoryName} 近 7 日新增 ${starsAdded7d} Star，候选项目 ${repositoryCount} 个。这个数字代表热度变化，不直接等同于项目质量。`;
}
