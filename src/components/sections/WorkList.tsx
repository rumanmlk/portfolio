import { MiniCard, ProjectCard } from '@/components/sections/ProjectCard';
import { Reveal } from '@/components/ui/Reveal';
import { content } from '@/content/content';

/**
 * Case studies first and always visible; the smaller projects sit behind a native <details>
 * (no JS, content stays in the server HTML). Numbers follow the order shown.
 */
export function WorkList() {
  const { projects, alsoBuilt, ui } = content;

  return (
    <>
      <ul className="work-list">
        {projects.map((project, index) => (
          <li key={project.id}>
            <Reveal>
              <ProjectCard project={project} index={index} />
            </Reveal>
          </li>
        ))}
      </ul>
      {alsoBuilt.length > 0 ? (
        <details className="work-more">
          <summary className="btn btn-surface work-more-summary">
            <span className="toggle-open">
              {ui.moreProjects} ({alsoBuilt.length})
            </span>
            <span className="toggle-close">{ui.fewerProjects}</span>
          </summary>
          <ul className="work-list" aria-label={ui.moreProjectsLabel}>
            {alsoBuilt.map((item, index) => (
              <li key={item.id}>
                <Reveal>
                  <MiniCard item={item} index={projects.length + index} />
                </Reveal>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}
