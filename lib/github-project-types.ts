export type GitHubProjectsStatus = "ready" | "error" | "rate_limited";

export type GitHubProjectFilter = {
  id: string;
  label: string;
  count: number;
};

export type GitHubProjectStats = {
  stars: number;
  forks: number;
  issues: number;
};

export type GitHubProjectTone = "sunset" | "violet" | "steel" | "emerald";

export type GitHubProjectCard = {
  id: number;
  name: string;
  title: string;
  repoPath: string;
  subtitle: string;
  description: string;
  tags: string[];
  bullets: string[];
  stacks: string[];
  tone: GitHubProjectTone;
  cornerLabel: string;
  stats: GitHubProjectStats;
  language: string;
  updatedAt: string;
  updatedRelative: string;
  repoUrl: string;
  demoUrl: string | null;
};

export type GitHubProjectsRateLimit = {
  remaining: number;
  resetAt: string | null;
};

export type GitHubProjectsResponse = {
  status: GitHubProjectsStatus;
  username: string;
  syncedAt: string;
  filters: GitHubProjectFilter[];
  projects: GitHubProjectCard[];
  message?: string;
  rateLimit?: GitHubProjectsRateLimit;
};

export const emptyGitHubProjectsResponse: GitHubProjectsResponse = {
  status: "ready",
  username: "wagnerparnoff",
  syncedAt: "",
  filters: [],
  projects: [],
};
