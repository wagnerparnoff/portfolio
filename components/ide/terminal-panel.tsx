import { useEffect, useRef, type RefObject } from "react";

type TerminalPanelProps = {
  visible: boolean;
  entries: Array<{ command: string; output?: string; isSystemMessage?: boolean }>;
  inputValue: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onHistoryUp: () => void;
  onHistoryDown: () => void;
};

export function TerminalPanel({
  visible,
  entries,
  inputValue,
  inputRef,
  onInputChange,
  onSubmit,
  onHistoryUp,
  onHistoryDown,
}: TerminalPanelProps) {
  const terminalBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const terminalBody = terminalBodyRef.current;

    if (!terminalBody) {
      return;
    }

    terminalBody.scrollTop = terminalBody.scrollHeight;
  }, [entries, visible]);

  return (
    <section className={`terminal-panel ${visible ? "" : "is-hidden"}`}>
      <div className="terminal-tabs">
        <button className="terminal-tab is-active" type="button">
          TERMINAL
        </button>
        <button className="terminal-tab" type="button">
          PROBLEMS
        </button>
        <button className="terminal-tab" type="button">
          OUTPUT
        </button>
      </div>

      <div className="terminal-body" aria-live="polite" ref={terminalBodyRef}>
        {entries.map((entry, index) => (
          <div className="terminal-entry" key={`${entry.command}-${index}`}>
            <div className={entry.isSystemMessage ? "terminal-output" : "terminal-command"}>
              {entry.isSystemMessage ? entry.command : `wagner@portfolio:~/portfolio$ ${entry.command}`}
            </div>
            {entry.output ? <div className="terminal-output">{entry.output}</div> : null}
          </div>
        ))}
      </div>

      <label className="terminal-input-row">
        <span className="terminal-prompt">wagner@portfolio:~/portfolio$</span>
        <input
          aria-label="Integrated terminal"
          className="terminal-input"
          ref={inputRef}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              onSubmit();
            }

            if (event.key === "ArrowUp") {
              event.preventDefault();
              onHistoryUp();
            }

            if (event.key === "ArrowDown") {
              event.preventDefault();
              onHistoryDown();
            }
          }}
          spellCheck={false}
          type="text"
          value={inputValue}
        />
      </label>
    </section>
  );
}
