import type { ReactNode } from "react";

type ActivityBarProps = {
  onFocusExplorer: () => void;
  onOpenSearch: () => void;
  onOpenSource: () => void;
  activeItem: "explorer" | "search" | "source";
};

const activityItems = [
  {
    id: "explorer",
    label: (
      <svg
        aria-hidden="true"
        fill="none"
        height="16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
        viewBox="0 0 24 24"
        width="16"
      >
        <rect height="11" rx="1.5" width="9" x="9" y="4" />
        <path d="M6.5 9H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-.5" />
      </svg>
    ),
    title: "Explorer",
  },
  {
    id: "search",
    label: (
      <svg
        aria-hidden="true"
        fill="none"
        height="16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
        width="16"
      >
        <circle cx="11" cy="11" r="6" />
        <path d="m20 20-4.35-4.35" />
      </svg>
    ),
    title: "Search",
  },
  { id: "source", label: "GT", title: "Source Control" },
];

type ActivityItem = {
  id: string;
  label: ReactNode;
  title: string;
};

export function ActivityBar({ onFocusExplorer, onOpenSearch, onOpenSource, activeItem }: ActivityBarProps) {
  return (
    <aside className="activity-bar" aria-label="Activity bar">
      {activityItems.map((item: ActivityItem) => (
        <button
          key={item.id}
          className={`activity-button ${activeItem === item.id ? "is-active" : ""}`}
          title={item.title}
          onClick={
            item.id === "explorer"
              ? onFocusExplorer
              : item.id === "search"
                ? onOpenSearch
                : item.id === "source"
                  ? onOpenSource
                  : undefined
          }
          type="button"
        >
          {item.label}
        </button>
      ))}
      <div className="activity-spacer" />
    </aside>
  );
}
