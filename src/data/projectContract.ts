export type ProjectSlug = 'glean' | 'capiro' | 'raind' | 'rakka';

export interface ProjectSummary {
  slug: ProjectSlug;
  name: string;
  tagline: string;
  stack: string;
  year: string | null;
}

export interface CaseSection {
  heading?: string;
  body: string[];
}

export interface CaseSpec {
  label: string;
  value: string;
}

export interface CaseStudyContent {
  slug: ProjectSlug;
  title: string;
  tagline: string;
  specs: CaseSpec[];
  repo?: { href: string; label: string };
  sections: CaseSection[];
  pull: string;
}

export type CaseStudies = {
  [Slug in ProjectSlug]: CaseStudyContent & { slug: Slug };
};
