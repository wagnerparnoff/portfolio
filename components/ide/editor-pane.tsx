import { getFileTypeLabel, highlightLine } from "@/lib/editor-utils";
import type { ProjectCard, WorkspaceFile } from "@/lib/workspace-data";
import { AboutView } from "./about-view";
import { GitHubView } from "./github-view";
import { ProjectsView } from "./projects-view";

type EditorPaneProps = {
  activeFile: WorkspaceFile;
  isAboutView: boolean;
  isGitHubView: boolean;
  isProjectsView: boolean;
  filterLabel: string;
  visibleProjects: ProjectCard[];
  githubActivity: {
    profile: {
      username: string;
      profileUrl: string;
      headline: string;
    };
    metrics: Array<{
      label: string;
      value: string;
    }>;
    repositories: Array<{
      name: string;
      url: string;
      updatedAt: string;
      description: string;
    }>;
    pullRequests: Array<{
      title: string;
      repo: string;
      url: string;
      updatedAt: string;
      state: string;
    }>;
    issues: Array<{
      title: string;
      repo: string;
      url: string;
      updatedAt: string;
      state: string;
    }>;
    discussions: Array<{
      title: string;
      repo: string;
      url: string;
      updatedAt: string;
      type: string;
    }>;
  };
  onFocusExplorer: () => void;
  onFocusTerminal: () => void;
  onOpenContact: () => void;
  onOpenProjects: () => void;
};

export function EditorPane({
  activeFile,
  isAboutView,
  isGitHubView,
  isProjectsView,
  filterLabel,
  visibleProjects,
  githubActivity,
  onFocusExplorer,
  onFocusTerminal,
  onOpenContact,
  onOpenProjects,
}: EditorPaneProps) {
  const lines = activeFile.content.split("\n");
  const isCustomView = isProjectsView || isAboutView || isGitHubView;

  return (
    <div className={`editor-region ${isCustomView ? "is-project-view" : ""}`}>
      <section className="editor-pane">
        <div className="editor-toolbar">
          <div className="breadcrumb">
            {isGitHubView
              ? "portfolio / github / activity"
              : isProjectsView
              ? "portfolio / _projects"
              : isAboutView
                ? "portfolio / _hello"
                : `portfolio / ${activeFile.path.replaceAll("/", " / ")}`}
          </div>
          <div className="editor-actions">
            <button className="editor-action" onClick={onFocusExplorer} type="button">
              Explorer
            </button>
            <button className="editor-action" onClick={onFocusTerminal} type="button">
              Terminal
            </button>
          </div>
        </div>

        <div className={`editor-content ${isCustomView ? "is-project-view" : ""}`} tabIndex={-1}>
          {!isCustomView && (
            <>
              <div className="line-numbers" aria-hidden="true">
                {lines.map((_, index) => (
                  <div key={`${activeFile.id}-line-${index + 1}`}>{index + 1}</div>
                ))}
              </div>
              <pre className="code-view">
                {lines.map((line, index) => (
                  <div
                    className={index === 0 ? "is-highlighted" : ""}
                    dangerouslySetInnerHTML={{
                      __html: highlightLine(line, activeFile.language) || "&nbsp;",
                    }}
                    key={`${activeFile.id}-content-${index + 1}`}
                  />
                ))}
              </pre>
            </>
          )}

          {isAboutView && (
            <div className="custom-view">
              <AboutView onOpenContact={onOpenContact} onOpenProjects={onOpenProjects} />
            </div>
          )}

          {isProjectsView && (
            <div className="custom-view">
              <ProjectsView
                filterLabel={filterLabel}
                onOpenContact={onOpenContact}
                projects={visibleProjects}
              />
            </div>
          )}

          {isGitHubView && (
            <div className="custom-view">
              <GitHubView
                discussions={githubActivity.discussions}
                issues={githubActivity.issues}
                metrics={githubActivity.metrics}
                profile={githubActivity.profile}
                pullRequests={githubActivity.pullRequests}
                repositories={githubActivity.repositories}
              />
            </div>
          )}
        </div>
      </section>

      {!isCustomView && (
        <aside className="minimap-pane" aria-label="Minimap">
          <div className="minimap-header">MINIMAP</div>
          <pre className="minimap-content">{activeFile.content}</pre>
        </aside>
      )}
    </div>
  );
}

export function getStatusFileType(
  activeFile: WorkspaceFile,
  isProjectsView: boolean,
  isAboutView: boolean,
  isGitHubView: boolean,
) {
  if (isGitHubView) {
    return "GitHub View";
  }

  if (isAboutView) {
    return "About View";
  }

  return isProjectsView ? "Projects View" : getFileTypeLabel(activeFile.language);
}
