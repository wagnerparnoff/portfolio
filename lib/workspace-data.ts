export type FileLanguage =
  | "Markdown"
  | "TypeScript"
  | "JSON"
  | "YAML"
  | "Shell"
  | "Plain Text";

export type WorkspaceFile = {
  type: "file";
  id: string;
  name: string;
  path: string;
  language: FileLanguage;
  content: string;
};

export type WorkspaceFolder = {
  type: "folder";
  name: string;
  children: WorkspaceNode[];
};

export type WorkspaceNode = WorkspaceFile | WorkspaceFolder;

export type ProjectFilter = {
  id: string;
  label: string;
  icon: string;
};

export type ProjectCard = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  visual: string;
  stacks: string[];
  tags: string[];
  bullets: string[];
  corner: string;
};

export const workspaceTree: WorkspaceNode[] = [
  {
    type: "folder",
    name: "src",
    children: [
      {
        type: "file",
        id: "about.md",
        name: "about.md",
        path: "src/about.md",
        language: "Markdown",
        content: `# Wagner Parnoff

Full Stack Software Engineer | 8+ anos construindo produtos digitais com foco em performance, arquitetura e experiencia de desenvolvimento.

## Sobre

Trabalho na interseccao entre produto, engenharia e operacao.
Gosto de transformar requisitos complexos em sistemas previsiveis, escalaveis e observaveis.
Atuo com discovery tecnico, definicao de arquitetura, padroes de codigo, DX e mentoring.

## Especialidades

- Arquitetura front-end e back-end orientada a dominio
- Integracoes entre APIs, filas, jobs e automacoes
- Design systems, acessibilidade e interfaces de alta fidelidade
- Observabilidade, monitoramento e otimizacao de performance
- Lideranca tecnica, revisao de codigo e crescimento de times

## Como navegar

- Abra arquivos pelo Explorer
- Use Ctrl + P para Quick Open
- Use Ctrl + J para mostrar ou ocultar o terminal
- Digite help no terminal para ver os comandos disponiveis

> Este portfolio foi desenhado para parecer um workspace real de um desenvolvedor senior.`,
      },
      {
        type: "file",
        id: "experience.ts",
        name: "experience.ts",
        path: "src/experience.ts",
        language: "TypeScript",
        content: `type Role = {
  company: string;
  title: string;
  period: string;
  highlights: string[];
};

export const experience: Role[] = [
  {
    company: "Fintech Scale",
    title: "Senior Full Stack Engineer",
    period: "2022 -> atual",
    highlights: [
      "Liderei a modernizacao de uma plataforma com 2M+ usuarios ativos",
      "Reduzi o tempo medio de deploy de 22 para 7 minutos",
      "Estruturei observabilidade com logs, tracing e alertas acionaveis",
    ],
  },
  {
    company: "Cloud Commerce",
    title: "Software Engineer",
    period: "2019 -> 2022",
    highlights: [
      "Criei modulos de checkout e catalogo com foco em resiliencia",
      "Implementei CI/CD, testes de contrato e pipelines multiambiente",
      "Apoiei a formacao tecnica do time com pair programming e guildas",
    ],
  },
];

export const principles = [
  "Automacao antes de repeticao",
  "Arquitetura pragmatica antes de excesso de camadas",
  "Clareza no codigo antes de genialidade opaca",
];`,
      },
      {
        type: "file",
        id: "projects.json",
        name: "projects.json",
        path: "src/projects.json",
        language: "JSON",
        content: `{
  "featuredProjects": [
    {
      "name": "dx-platform",
      "type": "internal developer platform",
      "impact": "padronizou deploy, secrets e observabilidade em 14 servicos",
      "stack": ["TypeScript", "Node.js", "Terraform", "GitHub Actions"]
    },
    {
      "name": "commerce-realtime",
      "type": "event-driven checkout orchestration",
      "impact": "aumentou conversao e reduziu falhas operacionais em momentos de pico",
      "stack": ["React", "Kafka", "PostgreSQL", "Redis"]
    },
    {
      "name": "ai-support-console",
      "type": "workspace operacional para atendimento com IA",
      "impact": "reduziu tempo de resposta e melhorou rastreabilidade das decisoes",
      "stack": ["Next.js", "Python", "OpenAI", "Docker"]
    }
  ],
  "currentFocus": [
    "sistemas distribuidos",
    "arquitetura orientada a eventos",
    "interfaces inspiradas em ferramentas de produtividade"
  ]
}`,
      },
      {
        type: "file",
        id: "skills.yml",
        name: "skills.yml",
        path: "src/skills.yml",
        language: "YAML",
        content: `core:
  - TypeScript
  - JavaScript
  - React
  - Next.js
  - Node.js
  - Python

data:
  - PostgreSQL
  - MySQL
  - Redis
  - Elasticsearch

platform:
  - Docker
  - CI/CD
  - GitHub Actions
  - Terraform
  - AWS

engineering:
  - System Design
  - Observability
  - Code Review
  - Performance
  - Mentoring`,
      },
    ],
  },
  {
    type: "folder",
    name: "contact",
    children: [
      {
        type: "file",
        id: "contact.sh",
        name: "contact.sh",
        path: "contact/contact.sh",
        language: "Shell",
        content: `#!/usr/bin/env bash

echo "email: wagnerparnoffpereira@gmail.com"
echo "linkedin: linkedin.com/in/wagnerparnoff"
echo "github: github.com/wagnerparnoff"
echo "location: Brasil / remoto"
echo "availability: aberto para projetos de alto impacto"`,
      },
      {
        type: "file",
        id: "shortcuts.txt",
        name: "shortcuts.txt",
        path: "contact/shortcuts.txt",
        language: "Plain Text",
        content: `ATALHOS DISPONIVEIS

Ctrl + P ........ Quick Open
Ctrl + B ........ Alterna Explorer
Ctrl + J ........ Alterna Terminal
Ctrl + Tab ...... Proxima aba
Ctrl + 1 ........ Foca Explorer
Ctrl + 2 ........ Foca editor
Ctrl + 3 ........ Foca terminal
Esc ............. Fecha Quick Open`,
      },
    ],
  },
];

export const projectShowcase: {
  filters: ProjectFilter[];
  projects: ProjectCard[];
} = {
  filters: [
    { id: "react", label: "React", icon: "*" },
    { id: "html", label: "HTML", icon: "H" },
    { id: "css", label: "CSS", icon: "C" },
    { id: "vue", label: "Vue", icon: "V" },
    { id: "angular", label: "Angular", icon: "A" },
    { id: "gatsby", label: "Gatsby", icon: "G" },
    { id: "flutter", label: "Flutter", icon: "F" },
  ],
  projects: [
    {
      id: "project-1",
      title: "Plataforma de Gestao Financeira",
      subtitle: "Projeto pessoal",
      description: "Workspace financeiro full stack com autenticacao, permissoes e operacao cloud-ready.",
      visual: "project-visual-1",
      stacks: ["react"],
      tags: ["Vue.js", "Node.js", "PostgreSQL", "Docker", "JWT"],
      bullets: [
        "Autenticacao JWT com controle de acesso por perfil",
        "Containerizado com Docker para deploy em cloud",
        "Controle financeiro completo, full stack do zero",
      ],
      corner: "{}",
    },
    {
      id: "project-2",
      title: "Smart TV Streaming Catalog",
      subtitle: "Projeto pessoal",
      description: "Catalogo de streaming otimizado para navegacao remota e deploy em ecossistema LG webOS.",
      visual: "project-visual-2",
      stacks: ["react", "vue"],
      tags: ["React", "TypeScript", "Vite", "TMDB API", "webOS SDK"],
      bullets: [
        "Deploy via webOS CLI para LG TV",
        "Catalogo dinamico consumindo TMDB API",
        "Navegacao otimizada para controle remoto",
      ],
      corner: "<>",
    },
    {
      id: "project-3",
      title: "Sistema de Gestao - Clinica Estetica",
      subtitle: "Projeto pessoal",
      description: "Painel administrativo com agenda, operacao interna e desenho visual inspirado em ferramentas reais.",
      visual: "project-visual-3",
      stacks: ["vue"],
      tags: ["React", "Vite", "FastAPI", "Design System"],
      bullets: [
        "Agenda, cadastro e operacao em um unico painel",
        "Fluxos administrativos com foco em produtividade",
        "Interface consistente com componentes reutilizaveis",
      ],
      corner: "V",
    },
  ],
};

export const tabPresentation: Record<string, string> = {
  "about.md": "_hello",
  "experience.ts": "_about-me",
  "projects.json": "_projects",
  "contact.sh": "_contact-me",
  "shortcuts.txt": "_shortcuts",
  "skills.yml": "_skills",
};

export const initialTabs = ["about.md", "projects.json", "experience.ts"];
export const defaultProjectFilters = ["react", "vue"];

export function flattenWorkspaceTree(nodes: WorkspaceNode[]): WorkspaceFile[] {
  const files: WorkspaceFile[] = [];

  nodes.forEach((node) => {
    if (node.type === "file") {
      files.push(node);
      return;
    }

    files.push(...flattenWorkspaceTree(node.children));
  });

  return files;
}

export const flattenedFiles = flattenWorkspaceTree(workspaceTree);
