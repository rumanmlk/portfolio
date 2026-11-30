import type { ReactNode } from 'react';

import { Sticker } from '@/components/ui/Sticker';
import { Chip, TagList } from '@/components/ui/Tag';
import { content, type AlsoBuilt, type Project } from '@/content/content';

type Props = { project: Project; index: number };

const linkOrder = ['live', 'code', 'evaluation', 'paper'] as const;

function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="project-block" aria-label={label}>
      <Sticker fill="yellow" as="div" className="project-block-label">
        {label}
      </Sticker>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="project-list">
      {items.map((item, i) => (
        <li key={`${i}-${item.slice(0, 24)}`}>{item}</li>
      ))}
    </ul>
  );
}

/** A case study card: always straight, always the same red shadow (B7). `index` only sets the number. */
export function ProjectCard({ project, index }: Props) {
  const { ui } = content;
  const cs = ui.caseStudy;
  const number = String(index + 1).padStart(2, '0');
  const titleId = `project-${project.id}-title`;
  const links = linkOrder.flatMap((key) => {
    const href = project.links?.[key];
    return href ? [{ key, href }] : [];
  });

  return (
    <article className="card project-card themed" aria-labelledby={titleId}>
      <div className="project-num" aria-hidden="true">
        <span className="display project-number">{number}</span>
      </div>

      <div className="project-body">
        <h3 id={titleId} className="project-title">
          {project.title}
        </h3>

        <p className="project-headline">{project.headline}</p>

        <div className="project-meta">
          <Chip>{ui.kinds[project.kind]}</Chip>
          {project.confidential ? <Chip className="chip-private">{ui.private}</Chip> : null}
          <span className="mono-sm text-muted">
            {project.ownership} <span aria-hidden="true">/</span> {project.period}
          </span>
        </div>

        <p className="project-summary">{project.summary}</p>

        <TagList items={project.stack} label={`Stack for ${project.title}`} />

        {links.length > 0 ? (
          <ul className="project-links" aria-label={`Links for ${project.title}`}>
            {links.map((l) => (
              <li key={l.key}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {ui.links[l.key]}
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        <details className="tech-details case-details">
          <summary className="tech-toggle">
            <span>{cs.read}</span>
          </summary>
          <div className="project-blocks">
            <Block label={cs.problem}>
              <p className="project-text">{project.problem}</p>
            </Block>

            <Block label={cs.built}>
              <ol className="project-flow">
                {project.built.map((step, i) => (
                  <li key={`${i}-${step.slice(0, 24)}`}>{step}</li>
                ))}
              </ol>
            </Block>

            {project.decisions.length > 0 ? (
              <Block label={cs.decisions}>
                <Bullets items={project.decisions} />
              </Block>
            ) : null}

            <Block label={cs.results}>
              <Bullets items={project.results} />
            </Block>

            {project.open.length > 0 ? (
              <Block label={cs.open}>
                <Bullets items={project.open} />
              </Block>
            ) : null}

            {project.inProgress && project.inProgress.length > 0 ? (
              <Block label={cs.inProgress}>
                <Bullets items={project.inProgress} />
              </Block>
            ) : null}

            <details className="tech-details">
              <summary className="tech-toggle">
                <span>{cs.technical}</span>
              </summary>
              <Bullets items={project.technical} />
            </details>
          </div>
        </details>
      </div>
    </article>
  );
}

/** A smaller project: same card chrome as a case study, without the case-study body. */
export function MiniCard({ item, index }: { item: AlsoBuilt; index: number }) {
  const { ui } = content;
  const titleId = `project-${item.id}-title`;

  return (
    <article className="card project-card themed" aria-labelledby={titleId}>
      <div className="project-num" aria-hidden="true">
        <span className="display project-number">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="project-body">
        <h3 id={titleId} className="project-title">
          {item.title}
        </h3>
        <div className="project-meta">
          <Chip>{ui.kinds[item.kind]}</Chip>
          {item.employer ? <Chip className="chip-private">{ui.private}</Chip> : null}
          <span className="mono-sm text-muted">
            {item.context ? `${item.context} / ` : ''}
            {item.period}
          </span>
        </div>
        <p className="project-summary">{item.text}</p>
        {item.links?.code ? (
          <ul className="project-links" aria-label={`Links for ${item.title}`}>
            <li>
              <a href={item.links.code} target="_blank" rel="noopener noreferrer">
                {ui.links.code}
              </a>
            </li>
          </ul>
        ) : null}
      </div>
    </article>
  );
}
