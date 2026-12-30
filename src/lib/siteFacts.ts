import { PROJECTS, type ProjectSlug } from '../data/projects';

export const EMAIL = 'mrakkakhairilzwar@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/m-rakka/';
export const REPO_URL = 'https://github.com/rokuroo171/raind';

export const LANGUAGES = ['javascript', 'typescript', 'go', 'python'] as const;
export const TOOLS = ['git', 'linux'] as const;

export interface ProjectFact {
  slug: ProjectSlug;
  route: string;
  name: string;
  tagline: string;
  type: string;
  role: string;
  stack: string;
  year: string | null;
  license: string | null;
  release: string | null;
  note: string | null;
}

const EXTRA: Record<
  ProjectSlug,
  { type: string; role: string; license: string | null; release: string | null; note: string | null }
> = {
  glean: { type: 'desktop app', role: 'developer', license: 'gpl-3.0', release: null, note: null },
  capiro: { type: 'desktop app', role: 'developer', license: 'gpl-3.0', release: null, note: 'early w.i.p.' },
  raind: { type: 'terminal app', role: 'developer', license: 'mit', release: 'v0.3.0', note: null },
  rakka: { type: 'website', role: 'developer', license: null, release: null, note: null },
};

export const PROJECT_FACTS: ProjectFact[] = PROJECTS.map((project) => {
  const extra = EXTRA[project.slug];
  return {
    slug: project.slug,
    route: `/work/${project.slug === 'rakka' ? 'this-site' : project.slug}`,
    name: project.name,
    tagline: project.tagline,
    stack: project.stack,
    year: project.year,
    ...extra,
  };
});
