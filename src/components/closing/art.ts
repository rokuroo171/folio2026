// Shared art constants and loaders for the closing section and cutscene.
export const HAND_SRC = '/art/Hand%20Frame%201.svg';
export const ASCII_SRC = '/art/ascii-hand.webp';
export const DOVE_SRC = '/art/hands-dove.webp';

// Source geometry, in viewBox units.
export const HAND_BOX = { w: 663, h: 330 };
export const ASCII_BOX = { w: 687, h: 404 };

// Index fingertip of each hand as a fraction of its own box.
export const HAND_TIP = { x: 0.9955, y: 0.5197 };
export const ASCII_TIP = { x: 0.0335, y: 0.505 };

// Draw order for the 18 hand paths: wrist first, index finger last.
export const HAND_ORDER = [3, 0, 2, 13, 12, 11, 10, 9, 6, 7, 8, 5, 4, 17, 14, 15, 16, 1];

// Seconds each path takes to ink, keyed by path index, and its start offset.
export const HAND_INK: Record<number, [number, number]> = {
  3: [0.0, 0.46],
  0: [0.06, 0.5],
  2: [0.3, 0.46],
  13: [0.46, 0.22],
  12: [0.5, 0.22],
  11: [0.54, 0.22],
  10: [0.58, 0.28],
  9: [0.64, 0.24],
  6: [0.7, 0.2],
  7: [0.74, 0.2],
  8: [0.78, 0.22],
  5: [0.84, 0.2],
  4: [0.88, 0.26],
  17: [0.94, 0.2],
  14: [0.98, 0.2],
  15: [1.02, 0.2],
  16: [1.06, 0.2],
  1: [1.02, 0.56],
};

let handPromise: Promise<string[]> | null = null;

// Fetches the owner's hand SVG once and returns its 18 path `d` strings, in source order.
export function loadHandPaths(): Promise<string[]> {
  if (!handPromise) {
    handPromise = fetch(HAND_SRC)
      .then((res) => res.text())
      .then((text) => {
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        return Array.from(doc.querySelectorAll('path'))
          .map((p) => p.getAttribute('d') || '')
          .filter(Boolean);
      })
      .catch(() => [] as string[]);
  }
  return handPromise;
}

export function preloadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image failed: ${src}`));
    img.src = src;
  });
}
