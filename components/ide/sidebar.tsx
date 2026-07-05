import type { ProjectFilter, WorkspaceNode } from "@/lib/workspace-data";

type SidebarProps = {
  collapsed: boolean;
  isGitHubView: boolean;
  isProjectsView: boolean;
  selectedNodeId: string;
  folders: Record<string, boolean>;
  projectFilters: string[];
  githubActivity: {
    metrics: Array<{
      label: string;
      value: string;
    }>;
    repositories: Array<{
      name: string;
      updatedAt: string;
    }>;
  };
  tree: WorkspaceNode[];
  filters: ProjectFilter[];
  onOpenFile: (fileId: string) => void;
  onToggleFolder: (folderName: string) => void;
  onToggleWorkspace: () => void;
  onToggleProjectFilter: (filterId: string) => void;
  workspaceExpanded: boolean;
};

function TreeBranch({
  nodes,
  depth,
  selectedNodeId,
  folders,
  onOpenFile,
  onToggleFolder,
}: {
  nodes: WorkspaceNode[];
  depth: number;
  selectedNodeId: string;
  folders: Record<string, boolean>;
  onOpenFile: (fileId: string) => void;
  onToggleFolder: (folderName: string) => void;
}) {
  return (
    <>
      {nodes.map((node) => {
        const indent = Array.from({ length: depth });

        if (node.type === "folder") {
          const isOpen = folders[node.name] !== false;

          return (
            <div className="tree-group" key={`folder-${node.name}-${depth}`}>
              <button className="tree-row is-folder" onClick={() => onToggleFolder(node.name)} type="button">
                {indent.map((_, index) => (
                  <span className="tree-indent" key={`folder-indent-${node.name}-${index}`} />
                ))}
                <span className="tree-caret">{isOpen ? "v" : ">"}</span>
                <span className="tree-name">{node.name}</span>
              </button>
              <div className={`tree-children ${isOpen ? "" : "is-hidden"}`}>
                <TreeBranch
                  depth={depth + 1}
                  folders={folders}
                  nodes={node.children}
                  onOpenFile={onOpenFile}
                  onToggleFolder={onToggleFolder}
                  selectedNodeId={selectedNodeId}
                />
              </div>
            </div>
          );
        }

        return (
          <button
            aria-selected={node.id === selectedNodeId}
            className={`tree-row ${node.id === selectedNodeId ? "is-selected" : ""}`}
            key={node.id}
            onClick={() => onOpenFile(node.id)}
            role="treeitem"
            type="button"
          >
            {indent.map((_, index) => (
              <span className="tree-indent" key={`file-indent-${node.id}-${index}`} />
            ))}
            <span className="tree-dot">.</span>
            <span className="tree-name">{node.name}</span>
          </button>
        );
      })}
    </>
  );
}

export function Sidebar({
  collapsed,
  isGitHubView,
  isProjectsView,
  selectedNodeId,
  folders,
  projectFilters,
  githubActivity,
  tree,
  filters,
  onOpenFile,
  onToggleFolder,
  onToggleWorkspace,
  onToggleProjectFilter,
  workspaceExpanded,
}: SidebarProps) {
  if (isGitHubView) {
    return (
      <aside className={`sidebar ${collapsed ? "is-collapsed" : ""}`}>
        <div className="sidebar-header">
          <span className="sidebar-title">GITHUB</span>
          <span className="sidebar-action">activity</span>
        </div>

        <div className="workspace-section">
          {githubActivity.metrics.map((metric) => (
            <div className="shortcut-row" key={metric.label}>
              <span>{metric.value}</span>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-title">RECENT REPOS</div>
          {githubActivity.repositories.slice(0, 4).map((repo) => (
            <div className="shortcut-row" key={repo.name}>
              <span>{repo.updatedAt.slice(5)}</span>
              <span>{repo.name}</span>
            </div>
          ))}
        </div>
      </aside>
    );
  }

  if (isProjectsView) {
    return (
      <aside className={`sidebar ${collapsed ? "is-collapsed" : ""}`}>
        <div className="sidebar-header" />
        <div className="workspace-section is-projects">
          <div className="projects-panel">
            <div className="projects-panel-header">projects</div>
            <div className="projects-filter-list">
              {filters.map((filter) => {
                const isActive = projectFilters.includes(filter.id);

                return (
                  <button
                    className={`projects-filter-item ${isActive ? "is-active" : ""}`}
                    key={filter.id}
                    onClick={() => onToggleProjectFilter(filter.id)}
                    type="button"
                  >
                    <span className="projects-filter-box">{isActive ? "v" : ""}</span>
                    <span className="projects-filter-icon">{filter.icon}</span>
                    <span>{filter.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="sidebar-footer">
          <div className="sidebar-footer-title">find me in:</div>
          <div className="shortcut-row">
            <span>IN</span>
            <span>linkedin</span>
          </div>
          <div className="shortcut-row">
            <span>GH</span>
            <span>github</span>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className={`sidebar ${collapsed ? "is-collapsed" : ""}`}>
      <div className="sidebar-header">
        <span className="sidebar-title">EXPLORER</span>
        <span className="sidebar-action">portfolio</span>
      </div>

      <div className="workspace-section">
        <div className="workspace-row">
          <button
            aria-expanded={workspaceExpanded}
            className="workspace-folder-toggle"
            onClick={onToggleWorkspace}
            type="button"
          >
            {workspaceExpanded ? "v" : ">"}
          </button>
          <span className="workspace-folder-name">PORTFOLIO</span>
        </div>

        {workspaceExpanded && (
          <div className="file-tree" aria-label="Portfolio files" role="tree">
            <TreeBranch
              depth={0}
              folders={folders}
              nodes={tree}
              onOpenFile={onOpenFile}
              onToggleFolder={onToggleFolder}
              selectedNodeId={selectedNodeId}
            />
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-footer-title">SHORTCUTS</div>
        <div className="shortcut-row">
          <span>Ctrl + P</span>
          <span>Quick Open</span>
        </div>
        <div className="shortcut-row">
          <span>Ctrl + B</span>
          <span>Explorer</span>
        </div>
        <div className="shortcut-row">
          <span>Ctrl + J</span>
          <span>Terminal</span>
        </div>
        <div className="shortcut-row">
          <span>Ctrl + Tab</span>
          <span>Next Tab</span>
        </div>
      </div>
    </aside>
  );
}
