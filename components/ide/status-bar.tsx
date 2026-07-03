type StatusBarProps = {
  fileType: string;
  position: string;
};

export function StatusBar({ fileType, position }: StatusBarProps) {
  return (
    <footer className="status-bar">
      <div className="status-left">
        <span className="status-item">main</span>
        <span className="status-item">portfolio.dev</span>
        <span className="status-item">{fileType}</span>
      </div>
      <div className="status-right">
        <span className="status-item">{position}</span>
        <span className="status-item">UTF-8</span>
        <span className="status-item">Dark Pro</span>
      </div>
    </footer>
  );
}
