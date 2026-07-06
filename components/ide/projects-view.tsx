import type { GitHubProjectCard, GitHubProjectFilter, GitHubProjectsRateLimit, GitHubProjectsStatus } from "@/lib/github-project-types";

type ProjectsViewProps = {
  activeFilters: string[];
  filters: GitHubProjectFilter[];
  filterLabel: string;
  isLoading: boolean;
  message?: string;
  onRetry: () => void;
  onToggleFilter: (filterId: string) => void;
  projects: GitHubProjectCard[];
  rateLimit?: GitHubProjectsRateLimit;
  status: GitHubProjectsStatus;
  syncedAt: string;
  username: string;
};

function formatRelativeToNow(date: string) {
  if (!date) {
    return "agora";
  }

  const now = Date.now();
  const target = new Date(date).getTime();
  const diffInSeconds = Math.round((target - now) / 1000);
  const formatter = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const units = [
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

function getActivitySegments(project: GitHubProjectCard) {
  const seed =
    project.id +
    project.stats.stars * 17 +
    project.stats.forks * 11 +
    project.stats.issues * 7 +
    project.name.length * 19;

  return Array.from({ length: 24 }, (_, index) => {
    const value = (seed + index * 23) % 100;

    if (value < 18) {
      return 0;
    }

    if (value < 48) {
      return 1;
    }

    if (value < 76) {
      return 2;
    }

    return 3;
  });
}

export function ProjectsView({
  activeFilters,
  filters,
  filterLabel,
  isLoading,
  message,
  onRetry,
  onToggleFilter,
  projects,
  rateLimit,
  status,
  syncedAt,
  username,
}: ProjectsViewProps) {
  const syncLabel =
    status === "rate_limited"
      ? `limite da GitHub API atingido${rateLimit?.resetAt ? ` · reset ${formatRelativeToNow(rateLimit.resetAt)}` : ""}`
      : status === "error"
        ? "sincronizacao indisponivel"
        : isLoading
          ? "sincronizando via GitHub API"
          : `sincronizado via GitHub API · ${formatRelativeToNow(syncedAt)}`;

  return (
    <section className="projects-view">
      <div className="projects-toolbar">
        <div className="projects-toolbar-head">
          <span className="projects-toolbar-path">portfolio / _projects</span>
        </div>
        <div className={`projects-sync projects-sync--${status === "ready" ? "ready" : status}`}>
          <span className="projects-sync-dot" aria-hidden="true" />
          <span>{syncLabel}</span>
        </div>
      </div>

      <div className="projects-content">
        <div className="projects-filter-row">
          <span className="projects-filter-label">stack:</span>
          <div className="projects-filter-pills" role="toolbar" aria-label="Project filters">
            <button
              aria-pressed={activeFilters.length === 0}
              className={`projects-pill ${activeFilters.length === 0 ? "is-active" : ""}`}
              onClick={() => onToggleFilter("all")}
              type="button"
            >
              Todos
            </button>
            {filters.map((filter) => (
              <button
                aria-pressed={activeFilters.includes(filter.id)}
                className={`projects-pill ${activeFilters.includes(filter.id) ? "is-active" : ""}`}
                key={filter.id}
                onClick={() => onToggleFilter(filter.id)}
                type="button"
              >
                <span className="projects-pill-dot" aria-hidden="true" />
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {(message || status !== "ready") && (
          <div className={`projects-banner projects-banner--${status}`} role="status">
            <div>
              <strong>{status === "rate_limited" ? "GitHub API limitada" : "Sincronizacao parcial"}</strong>
              <p>{message || `Filtro ativo: ${filterLabel}.`}</p>
            </div>
            <button className="projects-banner-action" onClick={onRetry} type="button">
              tentar novamente
            </button>
          </div>
        )}

        {isLoading && projects.length === 0 ? (
          <div className="projects-grid" aria-live="polite">
            {Array.from({ length: 6 }).map((_, index) => (
              <article className="project-card project-card--skeleton" key={`project-skeleton-${index}`}>
                <div className="project-preview" />
                <div className="project-body">
                  <div className="project-skeleton-line project-skeleton-line--title" />
                  <div className="project-skeleton-line project-skeleton-line--subtitle" />
                  <div className="project-skeleton-tags">
                    <span className="project-skeleton-chip" />
                    <span className="project-skeleton-chip" />
                    <span className="project-skeleton-chip" />
                  </div>
                  <div className="project-skeleton-line" />
                  <div className="project-skeleton-line" />
                  <div className="project-skeleton-line project-skeleton-line--short" />
                </div>
              </article>
            ))}
          </div>
        ) : projects.length ? (
          <div className="projects-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.id}>
                <div className={`project-preview project-preview--${project.tone}`}>
                  <span className="project-corner">{project.cornerLabel}</span>
                </div>
                <div className="project-body">
                  <span className="project-repo-path">{project.repoPath}</span>
                  <div className="project-meta">
                    <span className="project-caret">{">"}</span>
                    <span className="project-number">{project.title}</span>
                  </div>
                  <p className="project-subtitle">{project.subtitle}</p>
                  <div className="project-tags">
                    {project.tags.map((tag) => (
                      <span className="project-tag" key={`${project.id}-${tag}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="project-description">{project.description}</p>
                  <ul className="project-bullets">
                    {project.bullets.map((bullet) => (
                      <li key={`${project.id}-${bullet}`}>{bullet}</li>
                    ))}
                  </ul>
                  <div className="project-stats-row">
                    <span>{project.stats.stars} stars</span>
                    <span>{project.stats.forks} forks</span>
                    <span>{project.stats.issues} issues</span>
                  </div>
                  <div className="project-activity">
                    <div className="project-activity-meta">
                      <span>{project.updatedRelative}</span>
                      <span className="project-language">
                        <span className="project-language-dot" aria-hidden="true" />
                        {project.language}
                      </span>
                    </div>
                    <div className="project-activity-bars" aria-hidden="true">
                      {getActivitySegments(project).map((level, index) => (
                        <span className={`project-activity-bar level-${level}`} key={`${project.id}-activity-${index}`} />
                      ))}
                    </div>
                  </div>
                  <div className="project-actions">
                    <a className="project-action" href={project.repoUrl} rel="noreferrer" target="_blank">
                      view on github
                    </a>
                    {project.demoUrl ? (
                      <a className="project-action project-action--ghost" href={project.demoUrl} rel="noreferrer" target="_blank">
                        live demo
                      </a>
                    ) : (
                      <span className="project-action project-action--disabled">no live demo</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="projects-empty" role="status">
            <strong>Nenhum projeto encontrado</strong>
            <p>
              Nenhum repositorio publico corresponde ao filtro <span>{filterLabel}</span> para <span>{username}</span>.
            </p>
            <button className="projects-banner-action" onClick={onRetry} type="button">
              recarregar
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
