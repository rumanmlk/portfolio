import { WorkList } from '@/components/sections/WorkList';
import { RevealLines } from '@/components/ui/Reveal';
import { Sparkle } from '@/components/ui/Sparkle';
import { content } from '@/content/content';

/** Shown only while employer work is hidden: one line pointing to the resume and LinkedIn. */
function EmployerSummary() {
  const { employerSummary, socials, ui } = content;
  if (!employerSummary) return null;

  return (
    <div className="also-built-employer">
      <p>{ui.employerSummary}</p>
      <ul className="project-links" aria-label={ui.employerSummaryLinks}>
        <li>
          <a
            href={socials.resume}
            target="_blank"
            rel="noopener noreferrer"
            download={ui.resumeDialog.filename}
            data-resume-trigger=""
          >
            {ui.resume}
          </a>
        </li>
        <li>
          <a href={socials.linkedin} target="_blank" rel="noopener noreferrer">
            {ui.linkedin}
          </a>
        </li>
      </ul>
    </div>
  );
}

export function Work() {
  if (content.projects.length === 0 && content.alsoBuilt.length === 0) return null;
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="section-title">
        <h2 id="work-title" tabIndex={-1}>
          <RevealLines>{content.ui.sections.work}</RevealLines>
        </h2>
        <Sparkle size={22} fill="sky" />
      </div>
      <WorkList />
      <EmployerSummary />
    </section>
  );
}
