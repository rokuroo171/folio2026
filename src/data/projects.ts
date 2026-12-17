export type ProjectSlug = 'glean' | 'capiro' | 'raind' | 'rakka';

export interface ProjectSummary {
  slug: ProjectSlug;
  name: string;
  tagline: string;
  stack: string;
  year: string | null;
}

export const PROJECTS: ProjectSummary[] = [
  {
    slug: 'glean',
    name: 'glean',
    tagline: 'a notes app where every note is a star.',
    stack: 'go / react / wails',
    year: '2025',
  },
  {
    slug: 'capiro',
    name: 'capiro',
    tagline: 'a capture app with a curated showcase workflow.',
    stack: 'go / wails / react',
    year: '2025',
  },
  {
    slug: 'raind',
    name: 'raind',
    tagline: 'a terminal weather screensaver written in go. four modes, one static binary.',
    stack: 'go',
    year: null,
  },
  {
    slug: 'rakka',
    name: 'rakka',
    tagline: 'a charcoal drawing that moves.',
    stack: 'vite / react / gsap / lenis / three.js',
    year: null,
  },
];

export const PROJECT_BY_SLUG = Object.fromEntries(
  PROJECTS.map((project) => [project.slug, project]),
) as Record<ProjectSlug, ProjectSummary>;
