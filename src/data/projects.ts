import type { ProjectSummary } from './projectContract';
export type { ProjectSlug } from './projectContract';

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
    name: 'this site',
    tagline: 'editorial portfolio front, charcoal drawing studio back.',
    stack: 'vite / react / gsap / lenis',
    year: '2026',
  },
];
