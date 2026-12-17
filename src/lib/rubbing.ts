// Off the map: landmarks, the broken-path matcher, and the 8 px relief grid.
// Detection counts cells only, so it stays cheap.

export const EMAIL = 'mrakkakhairilzwar@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/m-rakka/';

export type LandmarkId = 'glean' | 'capiro' | 'raind' | 'gallery' | 'cv' | 'contact';

export interface Landmark {
  id: LandmarkId;
  name: string;
  path: string;
  x: number;
  y: number;
  kind: 'route' | 'contact';
}

export const LANDMARKS: Landmark[] = [
  { id: 'glean', name: 'glean', path: '/work/glean', x: 0.15, y: 0.17, kind: 'route' },
  { id: 'capiro', name: 'capiro', path: '/work/capiro', x: 0.5, y: 0.12, kind: 'route' },
  { id: 'raind', name: 'raind', path: '/work/raind', x: 0.82, y: 0.17, kind: 'route' },
  { id: 'gallery', name: 'gallery', path: '/gallery', x: 0.75, y: 0.5, kind: 'route' },
  { id: 'cv', name: 'cv', path: '/cv/', x: 0.62, y: 0.8, kind: 'route' },
  { id: 'contact', name: 'contact', path: '/#contact', x: 0.82, y: 0.76, kind: 'contact' },
];

export function landmarkById(id: LandmarkId): Landmark {
  return LANDMARKS.find((landmark) => landmark.id === id) ?? LANDMARKS[0];
}

const ALIASES: Record<string, LandmarkId> = {
  work: 'glean',
  projects: 'glean',
  portfolio: 'glean',
  works: 'glean',
  resume: 'cv',
  'cv.pdf': 'cv',
  cvpdf: 'cv',
  art: 'gallery',
  artworks: 'gallery',
  gallry: 'gallery',
  gallery: 'gallery',
  hire: 'contact',
  email: 'contact',
  about: 'contact',
  contact: 'contact',
};

export function cleanPath(raw: string): string {
  return raw
    .toLowerCase()
    .split(/[?#]/)[0]
    .replace(/^\/+|\/+$/g, '');
}

function stripExtension(value: string): string {
  return value.replace(/\.(html?|php|aspx?)$/, '');
}

export function editDistance(a: string, b: string): number {
  const row = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) row[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      prev = temp;
    }
  }
  return row[b.length];
}

export interface Suggestion {
  landmark: Landmark;
  matched: boolean;
}

export function suggestLandmark(pathname: string): Suggestion {
  const key = cleanPath(pathname);
  const segments = key.split('/').filter(Boolean);
  const candidates = [key, ...segments];

  for (const candidate of candidates) {
    const alias = ALIASES[candidate] ?? ALIASES[stripExtension(candidate)];
    if (alias) return { landmark: landmarkById(alias), matched: true };
  }

  for (const candidate of candidates) {
    if (candidate.length < 4) continue;
    for (const landmark of LANDMARKS) {
      if (landmark.name.length < 5) {
        if (candidate === landmark.name) return { landmark, matched: true };
        continue;
      }
      const limit = landmark.name.length >= 8 ? 2 : 1;
      if (editDistance(candidate, landmark.name) <= limit) {
        return { landmark, matched: true };
      }
    }
  }

  return { landmark: landmarkById('glean'), matched: false };
}

export const CELL = 8;
export const REVEAL_AT = 0.55;

export function sketchSize(width: number, height: number): number {
  return Math.max(22, Math.min(40, Math.min(width, height) * 0.062));
}

export interface Relief {
  cols: number;
  rows: number;
  cells: Set<number>;
}

const reliefCache = new Map<string, Relief>();

export function reliefFor(id: LandmarkId, width: number, height: number): Relief {
  const key = `${id}:${Math.round(width)}x${Math.round(height)}`;
  const cached = reliefCache.get(key);
  if (cached) return cached;

  const landmark = landmarkById(id);
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const cx = landmark.x * width;
  const cy = landmark.y * height;
  const radius = sketchSize(width, height) * 1.05;
  const cells = new Set<number>();

  const minCol = Math.max(0, Math.floor((cx - radius) / CELL));
  const maxCol = Math.min(cols - 1, Math.ceil((cx + radius) / CELL));
  const minRow = Math.max(0, Math.floor((cy - radius) / CELL));
  const maxRow = Math.min(rows - 1, Math.ceil((cy + radius) / CELL));

  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const dx = (col + 0.5) * CELL - cx;
      const dy = (row + 0.5) * CELL - cy;
      if (dx * dx + dy * dy <= radius * radius) cells.add(row * cols + col);
    }
  }

  const relief: Relief = { cols, rows, cells };
  reliefCache.set(key, relief);
  return relief;
}

export function rubCells(
  relief: Relief,
  cx: number,
  cy: number,
  radius: number,
  rubbed: Set<number>
): number {
  const minCol = Math.max(0, Math.floor((cx - radius) / CELL));
  const maxCol = Math.min(relief.cols - 1, Math.ceil((cx + radius) / CELL));
  const minRow = Math.max(0, Math.floor((cy - radius) / CELL));
  const maxRow = Math.min(relief.rows - 1, Math.ceil((cy + radius) / CELL));
  let added = 0;

  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const index = row * relief.cols + col;
      if (!relief.cells.has(index) || rubbed.has(index)) continue;
      const dx = (col + 0.5) * CELL - cx;
      const dy = (row + 0.5) * CELL - cy;
      if (dx * dx + dy * dy > radius * radius) continue;
      rubbed.add(index);
      added++;
    }
  }
  return added;
}

export function unfoundLandmarks(
  progress: Record<string, { charcoal: number; stylus: number }>
): Landmark[] {
  return LANDMARKS.filter((landmark) => {
    const state = progress[landmark.id];
    return !state || state.charcoal < REVEAL_AT || state.stylus < REVEAL_AT;
  });
}

export function isLandmarkComplete(state?: { charcoal: number; stylus: number }): boolean {
  return Boolean(state && state.charcoal >= REVEAL_AT && state.stylus >= REVEAL_AT);
}
