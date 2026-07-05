import type {
  GitHubDiscussionActivity,
  GitHubIssueActivity,
  GitHubPullRequestActivity,
  GitHubRepoActivity,
} from "@/lib/workspace-data";

type GitHubViewProps = {
  profile: {
    username: string;
    profileUrl: string;
    headline: string;
  };
  metrics: Array<{
    label: string;
    value: string;
  }>;
  repositories: GitHubRepoActivity[];
  pullRequests: GitHubPullRequestActivity[];
  issues: GitHubIssueActivity[];
  discussions: GitHubDiscussionActivity[];
};

export function GitHubView({
  profile,
  metrics,
  repositories,
  pullRequests,
  issues,
  discussions,
}: GitHubViewProps) {
  return (
    <section className="github-view">
      <div className="github-hero">
        <div className="github-hero-copy">
          <div className="github-kicker">github / activity</div>
          <h1 className="github-title">@{profile.username}</h1>
          <p className="github-summary">{profile.headline}</p>
        </div>

        <a className="github-profile-link" href={profile.profileUrl} rel="noreferrer" target="_blank">
          Open profile
        </a>
      </div>

      <div className="github-metrics" aria-label="GitHub metrics">
        {metrics.map((item) => (
          <div className="github-metric-card" key={item.label}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="github-grid">
        <div className="github-section">
          <div className="github-section-title">Recent repositories</div>
          <div className="github-list">
            {repositories.map((repo) => (
              <a className="github-list-item" href={repo.url} key={repo.url} rel="noreferrer" target="_blank">
                <div className="github-list-main">
                  <strong>{repo.name}</strong>
                  <span>{repo.description}</span>
                </div>
                <span className="github-list-meta">{repo.updatedAt}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="github-section">
          <div className="github-section-title">Merged pull requests</div>
          <div className="github-list">
            {pullRequests.map((pullRequest) => (
              <a
                className="github-list-item"
                href={pullRequest.url}
                key={pullRequest.url}
                rel="noreferrer"
                target="_blank"
              >
                <div className="github-list-main">
                  <strong>{pullRequest.title}</strong>
                  <span>{pullRequest.repo}</span>
                </div>
                <span className="github-list-meta">
                  {pullRequest.state} · {pullRequest.updatedAt}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="github-section">
          <div className="github-section-title">Opened issues</div>
          <div className="github-list">
            {issues.map((issue) => (
              <a className="github-list-item" href={issue.url} key={issue.url} rel="noreferrer" target="_blank">
                <div className="github-list-main">
                  <strong>{issue.title}</strong>
                  <span>{issue.repo}</span>
                </div>
                <span className="github-list-meta">
                  {issue.state} · {issue.updatedAt}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="github-section">
          <div className="github-section-title">Discussion activity</div>
          <div className="github-list">
            {discussions.map((discussion) => (
              <a
                className="github-list-item"
                href={discussion.url}
                key={discussion.url}
                rel="noreferrer"
                target="_blank"
              >
                <div className="github-list-main">
                  <strong>{discussion.title}</strong>
                  <span>{discussion.repo}</span>
                </div>
                <span className="github-list-meta">
                  {discussion.type} · {discussion.updatedAt}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
