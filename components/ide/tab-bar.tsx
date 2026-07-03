import type { WorkspaceFile } from "@/lib/workspace-data";

type TabBarProps = {
  openTabs: string[];
  activeFileId: string;
  getFileById: (fileId: string) => WorkspaceFile | undefined;
  tabPresentation: Record<string, string>;
  onOpenFile: (fileId: string) => void;
};

export function TabBar({
  openTabs,
  activeFileId,
  getFileById,
  tabPresentation,
  onOpenFile,
}: TabBarProps) {
  return (
    <div className="tab-bar" aria-label="Open tabs">
      {openTabs.map((fileId) => {
        const file = getFileById(fileId);

        if (!file) {
          return null;
        }

        return (
          <button
            key={fileId}
            className={`tab ${fileId === activeFileId ? "is-active" : ""}`}
            onClick={() => onOpenFile(fileId)}
            type="button"
          >
            <span className="tab-dot" />
            <span className="tab-name">{tabPresentation[file.id] || file.name}</span>
          </button>
        );
      })}
    </div>
  );
}
