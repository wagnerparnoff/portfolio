import "server-only";

import {
  type GitHubProjectCard,
  type GitHubProjectFilter,
  type GitHubProjectTone,
  type GitHubProjectsRateLimit,
  type GitHubProjectsResponse,
} from "./github-project-types";

type GitHubApiRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  archived: boolean;
  fork: boolean;
  private: boolean;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  topics?: string[];
};

const FALLBACK_USERNAME = "wagnerparnoff";
const GITHUB_API_BASE_URL = "https://api.github.com";
const LANGUAGE_PRIORITY = [
  "typescript",
  "javascript",
  "vue",
  "react",
  "next.js",
  "node.js",
  "python",
  "java",
  "go",
];

function resolveUsername() {
  return process.env.G_USERNAME?.trim() || FALLBACK_USERNAME;
}

function getTone(language: string | null): GitHubProjectTone {
  switch ((language || "").toLowerCase()) {
    case "typescript":
    case "react":
      return "steel";
    case "javascript":
    case "vue":
      return "emerald";
    case "python":
    case "go":
      return "violet";
    default:
      return "sunset";
  }
}

function toTitleCase(value: string) {
  return value.replace(/\b\w/g, (character) => character.toUpperCase());
}

function humanizeRepoName(name: string) {
  return toTitleCase(name.replace(/[-_]+/g, " "));
}

function formatRelativeDate(date: string) {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diffInSeconds = Math.round((then - now) / 1000);
  const formatter = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const units = [
    { unit: "year", seconds: 60 * 60 * 24 * 365 },
    { unit: "month", seconds: 60 * 60 * 24 * 30 },
    { unit: "week", seconds: 60 * 60 * 24 * 7 },
    { unit: "day", seconds: 60 * 60 * 24 },
    { unit: "hour", seconds: 60 * 60 },
    { unit: "minute", seconds: 60 },
  ] as const;

  for (const item of units) {
    const value = Math.round(diffInSeconds / item.seconds);
    if (Math.abs(value) >= 1) {
      return formatter.format(value, item.unit);
    }
  }

  return "agora";
}

function formatResetAt(resetAt: string | null) {
  if (!resetAt) {
    return "Reset do limite indisponivel.";
  }

  return `Novo reset ${formatRelativeDate(resetAt)}.`;
}

function toSentenceCase(language: string) {
  if (language.toLowerCase() === "typescript") {
    return "TypeScript";
  }

  if (language.toLowerCase() === "javascript") {
    return "JavaScript";
  }

  if (language.toLowerCase() === "vue") {
    return "Vue";
  }

  if (language.toLowerCase() === "react") {
    return "React";
  }

  return toTitleCase(language);
}

function extractTags(repo: GitHubApiRepo) {
  const values = [repo.language, ...(repo.topics || [])]
    .filter(Boolean)
    .map((item) => String(item).trim())
    .filter(Boolean);

  return Array.from(new Set(values)).slice(0, 5).map(toSentenceCase);
}

function extractStacks(repo: GitHubApiRepo) {
  const values = [repo.language, ...(repo.topics || [])]
    .filter(Boolean)
    .map((item) => String(item).trim().toLowerCase())
    .filter(Boolean);

  return Array.from(new Set(values)).slice(0, 6);
}

function createBullets(repo: GitHubApiRepo) {
  const bullets = [
    `Atualizado ${formatRelativeDate(repo.pushed_at)} na branch ${repo.default_branch}.`,
    `${repo.stargazers_count} stars, ${repo.forks_count} forks e ${repo.open_issues_count} issues abertas.`,
  ];

  if (repo.homepage) {
    bullets.push("Deploy publico disponivel para validacao ao vivo.");
  } else {
    bullets.push("Repositorio pronto para analise tecnica diretamente no GitHub.");
  }

  return bullets;
}

function createCornerLabel(repo: GitHubApiRepo) {
  if (repo.language) {
    return repo.language.slice(0, 1).toUpperCase();
  }

  return repo.name.slice(0, 1).toUpperCase();
}

function createProjectCard(repo: GitHubApiRepo): GitHubProjectCard {
  return {
    id: repo.id,
    name: repo.name,
    title: humanizeRepoName(repo.name),
    repoPath: repo.full_name,
    subtitle: `Projeto pessoal · ${repo.private ? "privado" : "publico"}`,
    description:
      repo.description ||
      "Repositorio ativo com foco em produto, engenharia de software e entrega de interface em ambiente real.",
    tags: extractTags(repo),
    bullets: createBullets(repo),
    stacks: extractStacks(repo),
    tone: getTone(repo.language),
    cornerLabel: createCornerLabel(repo),
    stats: {
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      issues: repo.open_issues_count,
    },
    language: repo.language || "Code",
    updatedAt: repo.updated_at,
    updatedRelative: formatRelativeDate(repo.updated_at),
    repoUrl: repo.html_url,
    demoUrl: repo.homepage,
  };
}

function rankRepo(repo: GitHubApiRepo) {
  const descriptionScore = repo.description ? 25 : 0;
  const homepageScore = repo.homepage ? 15 : 0;
  const starsScore = Math.min(repo.stargazers_count, 20);
  const topicsScore = Math.min((repo.topics || []).length, 5) * 2;
  const freshnessScore = Math.max(
    0,
    40 - Math.floor((Date.now() - new Date(repo.updated_at).getTime()) / (1000 * 60 * 60 * 24 * 14)),
  );

  return descriptionScore + homepageScore + starsScore + topicsScore + freshnessScore;
}

function buildFilters(projects: GitHubProjectCard[]): GitHubProjectFilter[] {
  const counts = new Map<string, number>();

  projects.forEach((project) => {
    project.stacks.forEach((stack) => {
      counts.set(stack, (counts.get(stack) || 0) + 1);
    });
  });

  return Array.from(counts.entries())
    .sort(([leftId, leftCount], [rightId, rightCount]) => {
      const leftIndex = LANGUAGE_PRIORITY.indexOf(leftId);
      const rightIndex = LANGUAGE_PRIORITY.indexOf(rightId);

      if (leftIndex !== -1 || rightIndex !== -1) {
        return (leftIndex === -1 ? Number.MAX_SAFE_INTEGER : leftIndex) -
          (rightIndex === -1 ? Number.MAX_SAFE_INTEGER : rightIndex);
      }

      if (rightCount !== leftCount) {
        return rightCount - leftCount;
      }

      return leftId.localeCompare(rightId);
    })
    .map(([id, count]) => ({
      id,
      label: toSentenceCase(id),
      count,
    }));
}

function parseRateLimit(headers: Headers): GitHubProjectsRateLimit {
  const remaining = Number(headers.get("x-ratelimit-remaining") || "0");
  const reset = Number(headers.get("x-ratelimit-reset") || "0");

  return {
    remaining,
    resetAt: Number.isFinite(reset) && reset > 0 ? new Date(reset * 1000).toISOString() : null,
  };
}

function getHeaders(token: string) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "User-Agent": "portfolio-ide",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

export async function getGitHubProjects(): Promise<GitHubProjectsResponse> {
  const token = process.env.G_TOKEN?.trim();
  const username = resolveUsername();

  if (!token) {
    return {
      status: "error",
      username,
      syncedAt: new Date().toISOString(),
      filters: [],
      projects: [],
      message: "GitHub token not found in the server environment.",
    };
  }

  const response = await fetch(`${GITHUB_API_BASE_URL}/users/${username}/repos?sort=updated&per_page=18&type=owner`, {
    headers: getHeaders(token),
    next: { revalidate: 600 },
  });
  const rateLimit = parseRateLimit(response.headers);

  if (response.status === 403 || response.status === 429) {
    return {
      status: "rate_limited",
      username,
      syncedAt: new Date().toISOString(),
      filters: [],
      projects: [],
      message: `Limite de requisicoes da API do GitHub atingido. ${formatResetAt(rateLimit.resetAt)}`,
      rateLimit,
    };
  }

  if (!response.ok) {
    return {
      status: "error",
      username,
      syncedAt: new Date().toISOString(),
      filters: [],
      projects: [],
      message: `GitHub API returned ${response.status}.`,
      rateLimit,
    };
  }

  const repositories = (await response.json()) as GitHubApiRepo[];
  const projects = repositories
    .filter((repo) => !repo.archived && !repo.fork && !repo.private)
    .sort((left, right) => rankRepo(right) - rankRepo(left))
    .slice(0, 9)
    .map(createProjectCard);

  return {
    status: "ready",
    username,
    syncedAt: new Date().toISOString(),
    filters: buildFilters(projects),
    projects,
    rateLimit,
  };
}
