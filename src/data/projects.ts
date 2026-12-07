export interface ProjectSummary {
  slug: 'glean' | 'capiro';
  index: string;
  name: string;
  tagline: string;
  stack: string;
  year: string;
}

export const PROJECTS: ProjectSummary[] = [
  {
    slug: 'glean',
    index: '01',
    name: 'glean',
    tagline: 'a notes app where every note is a star.',
    stack: 'go / react / wails',
    year: '2025',
  },
  {
    slug: 'capiro',
    index: '02',
    name: 'capiro',
    tagline: 'a capture app with a curated showcase workflow.',
    stack: 'go / wails / react',
    year: '2025',
  },
];
