/**
 * Feature flags only. Safe for client components — does not pull site copy,
 * projects, stack data, or site-url into the browser bundle.
 */
export const features = {
  intro: true,
  planet: true,
  smoothScroll: true,
} as const;

export type Features = typeof features;

/**
 * THE EMPLOYER-WORK SWITCH. One constant, read only by `content.ts`.
 *
 * false: the site shows Lexio plus a one-line "Professional experience at ExD" with links
 * to the resume and LinkedIn. PythinQ, Concord, Omnix AI and the Odoo line are not rendered
 * anywhere (cards, Also built, Experience, About, nav, JSON-LD, meta, social preview text).
 *
 * true (current): those four entries render, labelled as employer work.
 *
 * Flip it, then run `pnpm build`. Nothing else needs to change.
 */
export const SHOW_EMPLOYER_WORK = true;
