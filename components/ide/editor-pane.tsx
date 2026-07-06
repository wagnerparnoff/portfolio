import { getFileTypeLabel, highlightLine } from "@/lib/editor-utils";
import type {
  GitHubProjectCard,
  GitHubProjectFilter,
  GitHubProjectsRateLimit,
  GitHubProjectsStatus,
} from "@/lib/github-project-types";
import type { WorkspaceFile } from "@/lib/workspace-data";
import { AboutView } from "./about-view";
import { ProjectsView } from "./projects-view";

type EditorPaneProps = {
  activeFile: WorkspaceFile;
  activeProjectFilters: string[];
  projectFilters: GitHubProjectFilter[];
  projectMessage?: string;
  projectRateLimit?: GitHubProjectsRateLimit;
  projectStatus: GitHubProjectsStatus;
  projectsLoading: boolean;
  projectsSyncedAt: string;
  projectsUsername: string;
  isAboutView: boolean;
  isProjectsView: boolean;
  filterLabel: string;
  visibleProjects: GitHubProjectCard[];
  onFocusExplorer: () => void;
  onFocusTerminal: () => void;
  onOpenContact: () => void;
  onOpenProjects: () => void;
  onRetryProjects: () => void;
  onToggleProjectFilter: (filterId: string) => void;
};

export function EditorPane({
  activeFile,
  activeProjectFilters,
  projectFilters,
  projectMessage,
  projectRateLimit,
  projectStatus,
  projectsLoading,
  projectsSyncedAt,
  projectsUsername,
  isAboutView,
  isProjectsView,
  filterLabel,
  visibleProjects,
  onFocusExplorer,
  onFocusTerminal,
  onOpenContact,
  onOpenProjects,
  onRetryProjects,
  onToggleProjectFilter,
}: EditorPaneProps) {
  const lines = activeFile.content.split("\n");
  const isCustomView = isProjectsView || isAboutView;

  return (
    <div className={`editor-region ${isCustomView ? "is-project-view" : ""}`}>
      <section className="editor-pane">
        <div className="editor-toolbar">
          <div className="breadcrumb">
            {isProjectsView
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
                activeFilters={activeProjectFilters}
                filters={projectFilters}
                filterLabel={filterLabel}
                isLoading={projectsLoading}
                message={projectMessage}
                onRetry={onRetryProjects}
                onToggleFilter={onToggleProjectFilter}
                projects={visibleProjects}
                rateLimit={projectRateLimit}
                status={projectStatus}
                syncedAt={projectsSyncedAt}
                username={projectsUsername}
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
) {
  if (isAboutView) {
    return "About View";
  }

  return isProjectsView ? "Projects View" : getFileTypeLabel(activeFile.language);
}
