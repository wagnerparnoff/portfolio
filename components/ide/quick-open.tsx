import type { WorkspaceFile } from "@/lib/workspace-data";

type QuickOpenProps = {
  visible: boolean;
  query: string;
  quickOpenIndex: number;
  matches: WorkspaceFile[];
  onChangeQuery: (value: string) => void;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  onOpenFile: (fileId: string) => void;
  onArrowDown: () => void;
  onArrowUp: () => void;
  onConfirm: () => void;
};

export function QuickOpen({
  visible,
  query,
  quickOpenIndex,
  matches,
  onChangeQuery,
  onClose,
  onSelectIndex,
  onOpenFile,
  onArrowDown,
  onArrowUp,
  onConfirm,
}: QuickOpenProps) {
  return (
    <div
      aria-label="Quick Open"
      aria-modal="true"
      className={`quick-open ${visible ? "" : "hidden"}`}
      onClick={onClose}
      role="dialog"
    >
      <div className="quick-open-panel" onClick={(event) => event.stopPropagation()}>
        <div className="quick-open-prefix">{">"}</div>
        <input
          autoFocus={visible}
          className="quick-open-input"
          onChange={(event) => onChangeQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              onArrowDown();
            }

            if (event.key === "ArrowUp") {
              event.preventDefault();
              onArrowUp();
            }

            if (event.key === "Enter") {
              event.preventDefault();
              onConfirm();
            }

            if (event.key === "Escape") {
              event.preventDefault();
              onClose();
            }
          }}
          placeholder="Type a file to open..."
          type="text"
          value={query}
        />

        <div className="quick-open-results">
          {matches.length ? (
            matches.map((file, index) => (
              <button
                className={`quick-open-item ${index === quickOpenIndex ? "is-active" : ""}`}
                key={file.id}
                onClick={() => onOpenFile(file.id)}
                onMouseEnter={() => onSelectIndex(index)}
                type="button"
              >
                <span>{file.name}</span>
                <span className="quick-open-path">{file.path}</span>
              </button>
            ))
          ) : (
            <div className="quick-open-item">
              <span>No files found</span>
              <span className="quick-open-path">refine your search</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
