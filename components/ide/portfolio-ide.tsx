"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { listFiles } from "@/lib/editor-utils";
import {
  defaultProjectFilters,
  flattenedFiles,
  githubActivity,
  initialTabs,
  projectShowcase,
  tabPresentation,
  workspaceTree,
  type WorkspaceFile,
} from "@/lib/workspace-data";
import { ActivityBar } from "./activity-bar";
import { EditorPane, getStatusFileType } from "./editor-pane";
import { QuickOpen } from "./quick-open";
import { Sidebar } from "./sidebar";
import { StatusBar } from "./status-bar";
import { TabBar } from "./tab-bar";
import { TerminalPanel } from "./terminal-panel";

type TerminalEntry = {
  command: string;
  output?: string;
  isSystemMessage?: boolean;
};

const initialTerminalEntries: TerminalEntry[] = [
  {
    command: "Workspace started",
    output: [
      "Portfolio IDE loaded successfully.",
      "Use 'help' to see the available commands.",
      "Navigate through files as if you were in a real IDE.",
    ].join("\n"),
    isSystemMessage: true,
  },
];

export function PortfolioIde() {
  const [activeSidebarView, setActiveSidebarView] = useState<"explorer" | "source">("explorer");
  const [activeFileId, setActiveFileId] = useState("about.md");
  const [openTabs, setOpenTabs] = useState<string[]>(initialTabs);
  const [selectedNodeId, setSelectedNodeId] = useState("about.md");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [terminalVisible, setTerminalVisible] = useState(true);
  const [terminalHeight, setTerminalHeight] = useState(260);
  const [workspaceExpanded, setWorkspaceExpanded] = useState(true);
  const [quickOpenVisible, setQuickOpenVisible] = useState(false);
  const [quickOpenQuery, setQuickOpenQuery] = useState("");
  const [quickOpenIndex, setQuickOpenIndex] = useState(0);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>(initialTerminalEntries);
  const [projectFilters, setProjectFilters] = useState<string[]>(defaultProjectFilters);
  const [folders, setFolders] = useState<Record<string, boolean>>({
    src: true,
    contact: true,
  });

  const terminalInputRef = useRef<HTMLInputElement>(null);
  const workbenchRef = useRef<HTMLElement>(null);
  const resizeStartYRef = useRef<number | null>(null);
  const resizeStartHeightRef = useRef(260);

  const activeFile = useMemo(
    () => flattenedFiles.find((file) => file.id === activeFileId) ?? flattenedFiles[0],
    [activeFileId],
  );

  const isAboutView = activeFile.id === "about.md";
  const isProjectsView = activeFile.id === "projects.json";
  const isGitHubView = activeSidebarView === "source";

  const visibleProjects = useMemo(() => {
    if (!projectFilters.length) {
      return projectShowcase.projects;
    }

    return projectShowcase.projects.filter((project) =>
      project.stacks.some((stack) => projectFilters.includes(stack)),
    );
  }, [projectFilters]);

  const quickOpenMatches = useMemo(() => {
    const query = quickOpenQuery.trim().toLowerCase();

    return flattenedFiles.filter((file) => {
      if (!query) {
        return true;
      }

      return file.name.toLowerCase().includes(query) || file.path.toLowerCase().includes(query);
    });
  }, [quickOpenQuery]);

  function openQuickSearch() {
    setQuickOpenVisible(true);
    setQuickOpenQuery("");
    setQuickOpenIndex(0);
  }

  const projectFilterLabel = useMemo(() => {
    if (!projectFilters.length) {
      return "All stacks";
    }

    return projectFilters
      .map((filterId) => projectShowcase.filters.find((filter) => filter.id === filterId)?.label)
      .filter(Boolean)
      .join("; ");
  }, [projectFilters]);

  useEffect(() => {
    if (quickOpenIndex >= quickOpenMatches.length) {
      setQuickOpenIndex(0);
    }
  }, [quickOpenIndex, quickOpenMatches.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const modifier = event.ctrlKey || event.metaKey;

      if (modifier && event.key.toLowerCase() === "p") {
        event.preventDefault();
        openQuickSearch();
        return;
      }

      if (modifier && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setActiveSidebarView("explorer");
        setSidebarCollapsed((current) => !current);
        return;
      }

      if (modifier && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setTerminalVisible((current) => !current);
        return;
      }

      if (modifier && event.key === "Tab") {
        event.preventDefault();
        setOpenTabs((currentTabs) => {
          if (currentTabs.length < 2) {
            return currentTabs;
          }

          const currentIndex = currentTabs.indexOf(activeFileId);
          const nextId = currentTabs[(currentIndex + 1) % currentTabs.length];
          setActiveFileId(nextId);
          setSelectedNodeId(nextId);
          return currentTabs;
        });
        return;
      }

      if (modifier && event.key === "1") {
        event.preventDefault();
        setActiveSidebarView("explorer");
        setSidebarCollapsed(false);
        return;
      }

      if (modifier && event.key === "3") {
        event.preventDefault();
          if (!isProjectsView && !isAboutView) {
          setTerminalVisible(true);
          window.setTimeout(() => terminalInputRef.current?.focus(), 0);
        }
        return;
      }

      if (event.key === "Escape" && quickOpenVisible) {
        event.preventDefault();
        setQuickOpenVisible(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeFileId, isAboutView, isProjectsView, quickOpenVisible]);

  useEffect(() => {
    if (!isProjectsView && !isAboutView && terminalVisible) {
      terminalInputRef.current?.focus();
    }
  }, [isAboutView, isProjectsView, terminalVisible]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (resizeStartYRef.current === null) {
        return;
      }

      const workbenchHeight = workbenchRef.current?.clientHeight ?? window.innerHeight;
      const delta = resizeStartYRef.current - event.clientY;
      const nextHeight = resizeStartHeightRef.current + delta;
      const maxHeight = Math.max(180, Math.floor(workbenchHeight * 0.65));
      const constrainedHeight = Math.min(Math.max(nextHeight, 140), maxHeight);
      setTerminalHeight(constrainedHeight);
    };

    const handlePointerUp = () => {
      resizeStartYRef.current = null;
      document.body.classList.remove("is-resizing-terminal");
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  function getFileById(fileId: string) {
    return flattenedFiles.find((file) => file.id === fileId);
  }

  function openFile(fileId: string) {
    const file = getFileById(fileId);

    if (!file) {
      return;
    }

    setActiveFileId(fileId);
    setActiveSidebarView("explorer");
    setSelectedNodeId(fileId);
    setOpenTabs((currentTabs) => (currentTabs.includes(fileId) ? currentTabs : [...currentTabs, fileId]));
    setQuickOpenVisible(false);
  }

  function appendTerminalEntry(entry: TerminalEntry) {
    setTerminalEntries((current) => [...current, entry]);
  }

  function executeTerminalCommand(rawCommand: string) {
    const command = rawCommand.trim();

    if (!command) {
      return;
    }

    setTerminalHistory((current) => [command, ...current]);
    setHistoryIndex(-1);

    if (command === "clear") {
      setTerminalEntries([{ command, output: "" }]);
      setTerminalInput("");
      return;
    }

    if (command === "help") {
      appendTerminalEntry({
        command,
        output: [
          "Available commands:",
          "help .............. show this help",
          "ls ................ list files and folders",
          "tree .............. print the workspace structure",
          "open <file> ....... open a file in a tab",
          "cat <file> ........ print a file content",
          "tabs .............. list open tabs",
          "pwd ............... show current directory",
          "whoami ............ show professional summary",
          "contact ........... show main contact details",
          "clear ............. clear terminal",
        ].join("\n"),
      });
      setTerminalInput("");
      return;
    }

    if (command === "ls") {
      appendTerminalEntry({ command, output: "src  contact" });
      setTerminalInput("");
      return;
    }

    if (command === "tree") {
      appendTerminalEntry({ command, output: listFiles(workspaceTree) });
      setTerminalInput("");
      return;
    }

    if (command === "tabs") {
      appendTerminalEntry({
        command,
        output: openTabs
          .map((fileId, index) => {
            const file = getFileById(fileId);
            const marker = fileId === activeFileId ? "*" : " ";
            return `${marker} [${index + 1}] ${file?.name ?? fileId}`;
          })
          .join("\n"),
      });
      setTerminalInput("");
      return;
    }

    if (command === "pwd") {
      appendTerminalEntry({ command, output: "~/portfolio" });
      setTerminalInput("");
      return;
    }

    if (command === "whoami") {
      appendTerminalEntry({
        command,
        output:
          "Senior full stack engineer focused on architecture, DX, performance and high-impact digital products.",
      });
      setTerminalInput("");
      return;
    }

    if (command === "contact") {
      appendTerminalEntry({
        command,
        output: [
          "email: wagnerparnoffpereira@gmail.com",
          "linkedin: linkedin.com/in/wagnerparnoff",
          "github: github.com/wagnerparnoff",
          "location: Brasil / remoto",
        ].join("\n"),
      });
      setTerminalInput("");
      return;
    }

    if (command.startsWith("open ")) {
      const fileName = command.slice(5).trim().toLowerCase();
      const file = flattenedFiles.find(
        (entry) => entry.name.toLowerCase() === fileName || entry.path.toLowerCase() === fileName,
      );

      if (!file) {
        appendTerminalEntry({ command, output: `File not found: ${fileName}` });
        setTerminalInput("");
        return;
      }

      openFile(file.id);
      appendTerminalEntry({ command, output: `Opened file: ${file.path}` });
      setTerminalInput("");
      return;
    }

    if (command.startsWith("cat ")) {
      const fileName = command.slice(4).trim().toLowerCase();
      const file = flattenedFiles.find(
        (entry) => entry.name.toLowerCase() === fileName || entry.path.toLowerCase() === fileName,
      );

      appendTerminalEntry({
        command,
        output: file ? file.content : `File not found: ${fileName}`,
      });
      setTerminalInput("");
      return;
    }

    appendTerminalEntry({ command, output: `Command not recognized: ${command}` });
    setTerminalInput("");
  }

  function handleHistoryUp() {
    if (!terminalHistory.length) {
      return;
    }

    const nextIndex = Math.min(historyIndex + 1, terminalHistory.length - 1);
    setHistoryIndex(nextIndex);
    setTerminalInput(terminalHistory[nextIndex]);
  }

  function handleHistoryDown() {
    if (!terminalHistory.length) {
      return;
    }

    const nextIndex = Math.max(historyIndex - 1, -1);
    setHistoryIndex(nextIndex);
    setTerminalInput(nextIndex === -1 ? "" : terminalHistory[nextIndex]);
  }

  function toggleProjectFilter(filterId: string) {
    setProjectFilters((current) =>
      current.includes(filterId) ? current.filter((entry) => entry !== filterId) : [...current, filterId],
    );
  }

  function toggleFolder(folderName: string) {
    setFolders((current) => ({
      ...current,
      [folderName]: current[folderName] === false,
    }));
  }

  function startTerminalResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (!showTerminal) {
      return;
    }

    event.preventDefault();
    resizeStartYRef.current = event.clientY;
    resizeStartHeightRef.current = terminalHeight;
    document.body.classList.add("is-resizing-terminal");
  }

  const showTerminal = terminalVisible && !isProjectsView && !isAboutView && !isGitHubView;
  const statusPosition = isGitHubView
    ? `Repos ${githubActivity.metrics[0]?.value ?? "0"}, PRs ${githubActivity.metrics[1]?.value ?? "0"}`
    : isProjectsView
    ? `Cards ${visibleProjects.length}, Filters ${projectFilters.length}`
    : isAboutView
      ? "Interactive hero ready"
      : `Ln 1, Col ${Math.min(1, activeFile.content.length + 1)}`;

  return (
    <>
      <div className="ide-shell">
        <header className="titlebar">
          <div className="window-controls" aria-hidden="true">
            <span className="control close" />
            <span className="control minimize" />
            <span className="control maximize" />
          </div>
          <div className="workspace-meta">
            <span className="workspace-label">portfolio-workspace</span>
            <span className="workspace-separator">/</span>
            <span className="workspace-branch">main</span>
          </div>
          <div className="command-center">Dev Workspace</div>
        </header>

        <main className="ide-layout">
          <ActivityBar
            activeItem={quickOpenVisible ? "search" : activeSidebarView}
            onFocusExplorer={() => {
              setActiveSidebarView("explorer");
              setSidebarCollapsed(false);
            }}
            onOpenSearch={openQuickSearch}
            onOpenSource={() => {
              setActiveSidebarView("source");
              setSidebarCollapsed(false);
            }}
          />
          <Sidebar
            collapsed={sidebarCollapsed}
            filters={projectShowcase.filters}
            folders={folders}
            githubActivity={githubActivity}
            isGitHubView={isGitHubView}
            isProjectsView={isProjectsView}
            onOpenFile={openFile}
            onToggleFolder={toggleFolder}
            onToggleProjectFilter={toggleProjectFilter}
            onToggleWorkspace={() => setWorkspaceExpanded((current) => !current)}
            projectFilters={projectFilters}
            selectedNodeId={selectedNodeId}
            tree={workspaceTree}
            workspaceExpanded={workspaceExpanded}
          />

          <section
            className="workbench"
            ref={workbenchRef}
            style={{
              gridTemplateRows: showTerminal
                ? `42px minmax(0, 1fr) 6px ${terminalHeight}px`
                : "42px minmax(0, 1fr) 0 0",
            }}
          >
            <TabBar
              activeFileId={activeFileId}
              getFileById={getFileById}
              onOpenFile={openFile}
              openTabs={openTabs}
              tabPresentation={tabPresentation}
            />

            <EditorPane
              activeFile={activeFile}
              filterLabel={projectFilterLabel}
              githubActivity={githubActivity}
              isAboutView={isAboutView}
              isGitHubView={isGitHubView}
              isProjectsView={isProjectsView}
              onFocusExplorer={() => {
                setActiveSidebarView("explorer");
                setSidebarCollapsed(false);
              }}
              onFocusTerminal={() => {
                if (!isProjectsView && !isAboutView && !isGitHubView) {
                  setTerminalVisible(true);
                  window.setTimeout(() => terminalInputRef.current?.focus(), 0);
                }
              }}
              onOpenContact={() => openFile("contact.sh")}
              onOpenProjects={() => openFile("projects.json")}
              visibleProjects={visibleProjects}
            />

            <div
              aria-hidden={!showTerminal}
              className={`terminal-resizer ${showTerminal ? "" : "is-hidden"}`}
              onPointerDown={startTerminalResize}
              role="separator"
            />

            <TerminalPanel
              entries={terminalEntries}
              inputRef={terminalInputRef}
              inputValue={terminalInput}
              onHistoryDown={handleHistoryDown}
              onHistoryUp={handleHistoryUp}
              onInputChange={setTerminalInput}
              onSubmit={() => executeTerminalCommand(terminalInput)}
              visible={showTerminal}
            />
          </section>
        </main>

        <StatusBar
          fileType={getStatusFileType(activeFile, isProjectsView, isAboutView, isGitHubView)}
          position={statusPosition}
        />
      </div>

      <QuickOpen
        matches={quickOpenMatches}
        onArrowDown={() =>
          setQuickOpenIndex((current) => Math.min(current + 1, Math.max(quickOpenMatches.length - 1, 0)))
        }
        onArrowUp={() => setQuickOpenIndex((current) => Math.max(current - 1, 0))}
        onChangeQuery={(value) => {
          setQuickOpenQuery(value);
          setQuickOpenIndex(0);
        }}
        onClose={() => setQuickOpenVisible(false)}
        onConfirm={() => {
          const target = quickOpenMatches[quickOpenIndex];
          if (target) {
            openFile(target.id);
          }
        }}
        onOpenFile={openFile}
        onSelectIndex={setQuickOpenIndex}
        query={quickOpenQuery}
        quickOpenIndex={quickOpenIndex}
        visible={quickOpenVisible}
      />
    </>
  );
}
