"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

type AboutViewProps = {
  onOpenProjects: () => void;
  onOpenContact: () => void;
};

type MiniTerminalEntry = {
  type: "line" | "command";
  content: string;
};

const bootSequence = [
  "wagner-classic-os v1.984",
  "booting retro workstation...",
  "loading portfolio kernel...",
  "mounting /projects /about /contact",
  "terminal ready",
];

export function AboutView({ onOpenProjects, onOpenContact }: AboutViewProps) {
  const [bootIndex, setBootIndex] = useState(0);
  const [bootCompleted, setBootCompleted] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [entries, setEntries] = useState<MiniTerminalEntry[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bootCompleted) {
      return;
    }

    if (bootIndex >= bootSequence.length) {
      setBootCompleted(true);
      setEntries((current) => [
        ...current,
        { type: "line", content: "type 'help' to explore this workstation" },
      ]);
      return;
    }

    const timeout = window.setTimeout(() => {
      setEntries((current) => [...current, { type: "line", content: bootSequence[bootIndex] }]);
      setBootIndex((current) => current + 1);
    }, 550);

    return () => window.clearTimeout(timeout);
  }, [bootCompleted, bootIndex]);

  useEffect(() => {
    if (bootCompleted) {
      inputRef.current?.focus();
    }
  }, [bootCompleted]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [entries, inputValue]);

  const promptLabel = useMemo(() => "retro@wagner:~$", []);

  function runCommand(command: string) {
    const normalized = command.trim().toLowerCase();

    if (!normalized) {
      return;
    }

    setEntries((current) => [...current, { type: "command", content: `${promptLabel} ${command}` }]);

    if (normalized === "help") {
      setEntries((current) => [
        ...current,
        { type: "line", content: "available: help, whoami, projects, contact, stack, clear" },
      ]);
      return;
    }

    if (normalized === "whoami") {
      setEntries((current) => [
        ...current,
        {
          type: "line",
          content: "Wagner Parnoff - Senior Full Stack Engineer focused on architecture, DX and performance.",
        },
      ]);
      return;
    }

    if (normalized === "stack") {
      setEntries((current) => [
        ...current,
        { type: "line", content: "TypeScript | React | Next.js | Node.js | PostgreSQL | Docker | AWS" },
      ]);
      return;
    }

    if (normalized === "projects") {
      setEntries((current) => [...current, { type: "line", content: "opening _projects..." }]);
      window.setTimeout(() => onOpenProjects(), 250);
      return;
    }

    if (normalized === "contact") {
      setEntries((current) => [...current, { type: "line", content: "opening _contact-me..." }]);
      window.setTimeout(() => onOpenContact(), 250);
      return;
    }

    if (normalized === "clear") {
      setEntries([]);
      return;
    }

    setEntries((current) => [
      ...current,
      { type: "line", content: `command not found: ${normalized}` },
    ]);
  }

  return (
    <section className="about-view">
      <div className="about-copy">
        <div
          className="about-copy-intro typewriter-line"
          style={
            {
              "--type-delay": "0.2s",
              "--type-duration": "0.8s",
              "--type-steps": 10,
            } as CSSProperties
          }
        >
          Hello, i'm
        </div>
        <h1
          className="about-copy-title typewriter-line"
          style={
            {
              "--type-delay": "1.1s",
              "--type-duration": "1.5s",
              "--type-steps": 15,
            } as CSSProperties
          }
        >
          Wagner Parnoff
        </h1>
        <div
          className="about-copy-role typewriter-line"
          style={
            {
              "--type-delay": "2.8s",
              "--type-duration": "1.3s",
              "--type-steps": 27,
            } as CSSProperties
          }
        >
          {">"} Senior Full Stack Engineer
        </div>

        <div className="about-copy-code">
          <div
            className="typewriter-line"
            style={
              {
                "--type-delay": "4.3s",
                "--type-duration": "1.4s",
                "--type-steps": 35,
              } as CSSProperties
            }
          >
            // explore the workspace to continue
          </div>
          <div
            className="typewriter-line"
            style={
              {
                "--type-delay": "5.8s",
                "--type-duration": "2s",
                "--type-steps": 50,
              } as CSSProperties
            }
          >
            // use the retro terminal to open projects or contact
          </div>
          <div
            className="typewriter-line"
            style={
              {
                "--type-delay": "7.9s",
                "--type-duration": "2s",
                "--type-steps": 58,
              } as CSSProperties
            }
          >
            const <span>githubLink</span> = "https://github.com/wagnerparnoff"
          </div>
        </div>
      </div>

      <div className="about-machine-wrap">
        <div className="retro-machine">
          <div className="retro-computer-frame">
            <Image
              alt="Retro computer"
              className="retro-computer-image"
              height={500}
              priority
              src="/retro-computer.svg"
              width={500}
            />

            <div className="retro-screen-overlay">
              <div className="retro-screen-glow" />
              <div className="retro-terminal" ref={bodyRef}>
                {entries.map((entry, index) => (
                  <div
                    className={entry.type === "command" ? "retro-terminal-command" : "retro-terminal-line"}
                    key={`${entry.content}-${index}`}
                  >
                    {entry.content}
                  </div>
                ))}

                <label className={`retro-terminal-input-row ${bootCompleted ? "" : "is-disabled"}`}>
                  <span className="retro-terminal-prompt">{promptLabel}</span>
                  <input
                    className="retro-terminal-input"
                    disabled={!bootCompleted}
                    onChange={(event) => setInputValue(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        runCommand(inputValue);
                        setInputValue("");
                      }
                    }}
                    ref={inputRef}
                    spellCheck={false}
                    type="text"
                    value={inputValue}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
