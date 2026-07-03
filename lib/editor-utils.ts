import type { FileLanguage, WorkspaceNode } from "./workspace-data";

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function highlightLine(line: string, language: FileLanguage): string {
  let safe = escapeHtml(line);

  if (language === "Markdown") {
    safe = safe
      .replace(/^(&gt;.*)$/g, '<span class="token-comment">$1</span>')
      .replace(/^(#{1,6}\s.*)$/g, '<span class="token-heading">$1</span>')
      .replace(/^(-\s.*)$/g, '<span class="token-accent">$1</span>');
    return safe;
  }

  if (language === "JSON") {
    safe = safe
      .replace(/"([^"]+)"(?=\s*:)/g, '<span class="token-key">"$1"</span>')
      .replace(/:\s*"([^"]*)"/g, ': <span class="token-string">"$1"</span>')
      .replace(/:\s*(\d+)/g, ': <span class="token-number">$1</span>');
    return safe;
  }

  if (language === "YAML") {
    safe = safe
      .replace(/^([a-zA-Z-]+:)/g, '<span class="token-key">$1</span>')
      .replace(/^(\s*-\s.*)$/g, '<span class="token-accent">$1</span>');
    return safe;
  }

  if (language === "TypeScript") {
    safe = safe
      .replace(/\b(type|export|const|string)\b/g, '<span class="token-key">$1</span>')
      .replace(/\b(return)\b/g, '<span class="token-operator">$1</span>')
      .replace(/"([^"]*)"/g, '<span class="token-string">"$1"</span>')
      .replace(/\b(\d+)\b/g, '<span class="token-number">$1</span>');
    return safe;
  }

  if (language === "Shell") {
    safe = safe
      .replace(/^(#!.*)$/g, '<span class="token-comment">$1</span>')
      .replace(/\b(echo)\b/g, '<span class="token-key">$1</span>')
      .replace(/"([^"]*)"/g, '<span class="token-string">"$1"</span>');
    return safe;
  }

  return safe;
}

export function getFileTypeLabel(language: FileLanguage): string {
  const labels: Record<FileLanguage, string> = {
    Markdown: "Markdown",
    JSON: "JSON",
    YAML: "YAML",
    TypeScript: "TypeScript",
    Shell: "Shell",
    "Plain Text": "Text",
  };

  return labels[language] ?? language;
}

export function listFiles(nodes: WorkspaceNode[], prefix = ""): string {
  return nodes
    .map((node) => {
      if (node.type === "folder" && node.children) {
        const folderPath = `${prefix}${node.name}/`;
        return [folderPath, listFiles(node.children, folderPath)].join("\n");
      }

      return `${prefix}${node.name}`;
    })
    .join("\n");
}
