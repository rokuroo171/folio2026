import type { ProjectSlug } from '../data/projects';

export interface CaseSection {
  heading?: string;
  body: string[];
}

export interface CaseStudyContent {
  slug: ProjectSlug;
  title: string;
  tagline: string;
  facts: string[];
  repo?: { href: string; label: string };
  sections: CaseSection[];
  pull: string;
}

export const CASE_STUDIES: Record<ProjectSlug, CaseStudyContent> = {
  glean: {
    slug: 'glean',
    title: 'glean',
    tagline: 'a notes app where every note is a star.',
    facts: ['go / react / wails', 'gpl-3.0', '2025'],
    sections: [
      {
        heading: 'context',
        body: [
          'glean started from wanting a cozier, night-themed markdown notebook without plugin bloat. plain markdown files live in a folder with a .glean json sidecar, so the notebook outlives the app.',
        ],
      },
      {
        heading: 'the problem',
        body: [
          'a notebook should not need a pile of plugins to feel good to write in. the writing should not be trapped in the app that opens it.',
        ],
      },
      {
        heading: 'one key decision',
        body: [
          'the constellation is never authored. no manual tags, no drawn edges. opening and revisiting a note sets star brightness, and co-visit patterns draw the lines in trails.json.',
        ],
      },
      {
        heading: 'how it works',
        body: [
          "notes stay as plain markdown in a folder, with a .glean json sidecar alongside them. each visit sets a star's brightness. notes visited together draw the lines stored in trails.json.",
        ],
      },
    ],
    pull: 'the files are the notebook.',
  },
  capiro: {
    slug: 'capiro',
    title: 'capiro',
    tagline: 'a capture app with a curated showcase workflow.',
    facts: ['go / wails / react', 'gpl-3.0', 'early w.i.p.', '2025'],
    sections: [
      {
        heading: 'context',
        body: [
          'capiro was built to turn raw region, window, and fullscreen captures into clean showcase frames without opening a separate editor.',
        ],
      },
      {
        heading: 'the problem',
        body: [
          'the gap between a raw capture and a frame worth showing is usually filled by another editor. capiro keeps that work inside the capture app.',
        ],
      },
      {
        heading: 'one key decision',
        body: [
          'compositing happens in go. the live preview and the exported image share one pipeline, so preview and exported png/jpeg match.',
        ],
      },
      {
        heading: 'how it works',
        body: [
          'capiro takes raw region, window, and fullscreen captures and composites them into a showcase frame in go. windows capture is wired today. png and jpeg export work; webp is not wired yet.',
        ],
      },
    ],
    pull: 'one pipeline from capture to export.',
  },
  raind: {
    slug: 'raind',
    title: 'raind',
    tagline: 'a terminal weather screensaver written in go.',
    facts: [
      'go',
      'mit',
      'four modes: rain, thunder, snow, meteor shower',
      'single static binary, no cgo, runs anywhere',
      'release v0.3.0',
    ],
    repo: { href: 'https://github.com/rokuroo171/raind', label: 'github.com/rokuroo171/raind' },
    sections: [
      {
        body: [
          'raind is a terminal weather screensaver written in go. it has four modes: rain, thunder, snow and meteor shower.',
          'it builds as a single static binary with no cgo, so the same file runs anywhere without a toolchain or shared libraries on the host.',
          'the repository assets hold the preview loop for each mode. the current release is v0.3.0, under the mit licence.',
        ],
      },
    ],
    pull: 'four weathers, one binary.',
  },
  rakka: {
    slug: 'rakka',
    title: 'rakka.',
    tagline: 'a charcoal drawing that moves.',
    facts: ['vite / react / gsap / lenis / three.js', 'type: bricolage grotesque, hanken grotesk, caveat, self-hosted'],
    sections: [
      {
        heading: 'two sides',
        body: [
          'the page has two sides: a developer side built in vite, react, gsap, lenis and three.js, and an art side that opens when the two hands touch.',
        ],
      },
    ],
    pull: 'two sides of one sheet.',
  },
};
