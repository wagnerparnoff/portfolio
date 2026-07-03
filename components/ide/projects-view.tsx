import type { ProjectCard } from "@/lib/workspace-data";

type ProjectsViewProps = {
  filterLabel: string;
  projects: ProjectCard[];
  onOpenContact: () => void;
};

export function ProjectsView({ filterLabel, projects, onOpenContact }: ProjectsViewProps) {
  return (
    <section className="projects-view">
      <div className="projects-toolbar">
        <div className="projects-filter-tags">
          <span>{filterLabel}</span>
        </div>
        <span className="projects-toolbar-close">x</span>
      </div>
      <div className="projects-grid">
        {projects.map((project) => (
          <article className="project-card" key={project.id}>
            <div className={`project-preview ${project.visual}`}>
              <span className="project-corner">{project.corner}</span>
            </div>
            <div className="project-body">
              <div className="project-meta">
                <span className="project-caret">{">"}</span>
                <span className="project-number">{project.title}</span>
              </div>
              <p className="project-subtitle">{project.subtitle}</p>
              <div className="project-tags">
                {project.tags.map((tag) => (
                  <span className="project-tag" key={`${project.id}-${tag}`}>
                    {tag}
                  </span>
                ))}
              </div>
              <p className="project-description">{project.description}</p>
              <ul className="project-bullets">
                {project.bullets.map((bullet) => (
                  <li key={`${project.id}-${bullet}`}>{bullet}</li>
                ))}
              </ul>
              <button className="project-action" onClick={onOpenContact} type="button">
                view-project
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
