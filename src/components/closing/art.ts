// Shared art constants and loaders for the closing section and cutscene.
export const HAND_SRC = '/art/Hand%20Frame%201.svg';
export const ASCII_SRC = '/art/ASCII%20Frame%201.svg';
export const DOVE_SRC = '/art/hands-dove.webp';

// Source geometry, in viewBox units.
export const HAND_BOX = { w: 663, h: 330 };
export const ASCII_BOX = { w: 687, h: 404 };

// Index fingertip of each hand as a fraction of its own box.
export const HAND_TIP = { x: 0.9955, y: 0.5197 };
export const ASCII_TIP = { x: 0.0335, y: 0.505 };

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
