import type { CaseStudies } from '../data/projectContract';

export const CASE_STUDIES: CaseStudies = {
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
          'capiro composites captures into a showcase frame in go. windows capture is wired today. png and jpeg export work; webp is not wired yet.',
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
        heading: 'the screensaver',
        body: [
          'raind is a terminal weather screensaver written in go. it has four modes: rain, thunder, snow and meteor shower.',
        ],
      },
      {
        heading: 'the build',
        body: [
          'it builds as a single static binary per target with no cgo. the host does not need a go toolchain or shared libraries.',
        ],
      },
      {
        heading: 'the release',
        body: [
          'the repository assets hold the preview loop for each mode. the current release is v0.3.0, under the mit licence.',
        ],
      },
    ],
    pull: 'four weathers, one binary.',
  },
  rakka: {
    slug: 'rakka',
    title: 'this site',
    tagline: 'a charcoal drawing that moves.',
    facts: ['vite / react / gsap / lenis / three.js', 'type: bricolage grotesque, hanken grotesk, caveat, self-hosted'],
    sections: [
      {
        heading: 'the front',
        body: [
          'the developer side opens with a charcoal room and a curled sheet. the work index leads into individual case studies, followed by a drawing and a short account of how drawing led to code.',
        ],
      },
      {
        heading: 'the other side',
        body: [
          'the two hands reach toward an ember at the end of the page. touching it opens the art side, where the charcoal drawing and the two studies sit together.',
        ],
      },
      {
        heading: 'the materials',
        body: [
          'the site uses vite, react, gsap, lenis and three.js. bricolage grotesque, hanken grotesk and caveat are self-hosted.',
        ],
      },
    ],
    pull: 'two sides of one sheet.',
  },
};
