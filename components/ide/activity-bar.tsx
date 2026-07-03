type ActivityBarProps = {
  onFocusExplorer: () => void;
};

const activityItems = [
  { id: "explorer", label: "EX", title: "Explorer" },
  { id: "search", label: "SR", title: "Search" },
  { id: "source", label: "GT", title: "Source Control" },
  { id: "assist", label: "AI", title: "AI" },
];

export function ActivityBar({ onFocusExplorer }: ActivityBarProps) {
  return (
    <aside className="activity-bar" aria-label="Activity bar">
      {activityItems.map((item, index) => (
        <button
          key={item.id}
          className={`activity-button ${index === 0 ? "is-active" : ""}`}
          title={item.title}
          onClick={item.id === "explorer" ? onFocusExplorer : undefined}
          type="button"
        >
          {item.label}
        </button>
      ))}
      <div className="activity-spacer" />
      <button className="activity-button profile-button" title="Profile" type="button">
        WP
      </button>
    </aside>
  );
}
