import type { CaseStudies } from '../data/projectContract';

export const CASE_STUDIES: CaseStudies = {
  glean: {
    slug: 'glean',
    title: 'glean',
    tagline: 'a notes app where every note is a star.',
    specs: [
      { label: 'type', value: 'desktop app' },
      { label: 'role', value: 'developer' },
      { label: 'stack', value: 'go / react / wails' },
      { label: 'license', value: 'gpl-3.0' },
      { label: 'year', value: '2025' },
    ],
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
    specs: [
      { label: 'type', value: 'desktop app' },
      { label: 'role', value: 'developer' },
      { label: 'stack', value: 'go / wails / react' },
      { label: 'license', value: 'gpl-3.0' },
      { label: 'status', value: 'early w.i.p.' },
      { label: 'year', value: '2025' },
    ],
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
    specs: [
      { label: 'type', value: 'terminal app' },
      { label: 'role', value: 'developer' },
      { label: 'language', value: 'go' },
      { label: 'license', value: 'mit' },
      { label: 'release', value: 'v0.3.0' },
      { label: 'modes', value: 'rain, thunder, snow, meteor shower' },
      { label: 'build', value: 'single static binary, no cgo, runs anywhere' },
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
    tagline: 'editorial portfolio front, charcoal drawing studio back.',
    specs: [
      { label: 'type', value: 'website' },
      { label: 'role', value: 'developer' },
      { label: 'year', value: '2026' },
      { label: 'stack', value: 'vite / react / gsap / lenis' },
      {
        label: 'typefaces',
        value: 'bricolage grotesque, bodoni moda, hanken grotesk, caveat, jetbrains mono, self-hosted',
      },
    ],
    sections: [
      {
        heading: 'the front',
        body: [
          'a typographic cover in two inks on bone paper: a stacked headline in bricolage grotesque and bodoni italic, a charcoal drawing mounted beside it, a visitor-local clock and a four-row project index.',
        ],
      },
      {
        heading: 'the touch',
        body: [
          'at the end of the page a drawn hand and a hand typed in ascii reach for a red ember. touching it burns the paper through to the studio. the scene is rendered live in webgl, with a video of it for machines that cannot run it.',
        ],
      },
      {
        heading: 'the other side',
        body: [
          'the studio is for the drawings only. swipe to the next sheet, turn it over to read the back, look closer at the grain, or draw on your own sheet, lay it on the table and save it.',
        ],
      },
      {
        heading: 'the details',
        body: [
          'the cursor is loose material that takes the shape of what it points at: letters here, charcoal dust in the studio. a missing page draws two hands out of its own address. vite, react, gsap and lenis, with self-hosted type.',
        ],
      },
    ],
    pull: 'two sides of one sheet.',
  },
};
