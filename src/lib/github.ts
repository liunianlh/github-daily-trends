import type { CategoryId } from "./types";

export interface GithubRepository {
  githubId: number;
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string;
  description: string | null;
  primaryLanguage: string | null;
  topics: string[];
  stars: number;
  forks: number;
  openIssues: number;
  sourceType: string;
  categories: CategoryId[];
}

const candidateQueries: Array<{ query: string; sourceType: string; categories: CategoryId[] }> = [
  { query: "stars:>10000 sort:stars-desc", sourceType: "top100", categories: ["devtools_cli_ide"] },
  { query: "AI LLM stars:>500 sort:stars-desc", sourceType: "ai_keyword", categories: ["ai_llm"] },
  { query: "agent automation stars:>300 sort:stars-desc", sourceType: "agent_keyword", categories: ["agent_automation"] },
  { query: "MCP tools stars:>100 sort:stars-desc", sourceType: "mcp_keyword", categories: ["mcp_tools"] },
  { query: "prompt workflow skills stars:>100 sort:stars-desc", sourceType: "skills_keyword", categories: ["skills_prompt_workflow"] },
  { query: "CLI IDE developer tools stars:>1000 sort:stars-desc", sourceType: "devtools_keyword", categories: ["devtools_cli_ide"] }
];

const MAX_DESCRIPTION_LENGTH = 500;

export async function fetchCandidateRepositories(limitPerQuery = 20): Promise<GithubRepository[]> {
  const token = process.env.GITHUB_TOKEN;
  const seen = new Map<number, GithubRepository>();

  for (const candidate of candidateQueries) {
    const repos = await searchRepositories(candidate.query, limitPerQuery, token);
    for (const repo of repos) {
      const existing = seen.get(repo.githubId);
      if (existing) {
        existing.categories = Array.from(new Set([...existing.categories, ...candidate.categories]));
        continue;
      }

      seen.set(repo.githubId, {
        ...repo,
        sourceType: candidate.sourceType,
        categories: candidate.categories
      });
    }
  }

  return Array.from(seen.values());
}

async function searchRepositories(
  query: string,
  perPage: number,
  token: string | undefined
): Promise<Array<Omit<GithubRepository, "sourceType" | "categories">>> {
  const url = new URL("https://api.github.com/search/repositories");
  url.searchParams.set("q", query);
  url.searchParams.set("sort", "stars");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", String(perPage));

  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  if (!response.ok) {
    throw new Error(`GitHub search failed: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as {
    items: Array<{
      id: number;
      owner: { login: string };
      name: string;
      full_name: string;
      html_url: string;
      description: string | null;
      language: string | null;
      topics?: string[];
      stargazers_count: number;
      forks_count: number;
      open_issues_count: number;
    }>;
  };

  return payload.items.map((item) => ({
    githubId: item.id,
    owner: item.owner.login,
    name: item.name,
    fullName: item.full_name,
    htmlUrl: item.html_url,
    description: normalizeGithubDescription(item.description),
    primaryLanguage: item.language,
    topics: item.topics ?? [],
    stars: item.stargazers_count,
    forks: item.forks_count,
    openIssues: item.open_issues_count
  }));
}

export function normalizeGithubDescription(description: string | null): string | null {
  const normalized = description?.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return null;
  }

  if (normalized.length <= MAX_DESCRIPTION_LENGTH) {
    return normalized;
  }

  return `${normalized.slice(0, MAX_DESCRIPTION_LENGTH - 3)}...`;
}
