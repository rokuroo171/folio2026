import { DOVE_SRC } from '../components/closing/art';

export interface Artwork {
  id: string;
  title: string;
  meta: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Written on the back of the sheet, in the owner's own words. */
  note?: string;
}

// The owner works under public/art, in gallery order. The dove is the only
// gallery piece supplied so far; the closing hands stay cutscene material.
export const ARTWORKS: Artwork[] = [
  {
    id: 'held-still',
    title: 'held, still',
    meta: 'charcoal, 24.11.26',
    src: DOVE_SRC,
    width: 864,
    height: 1152,
    alt: 'charcoal drawing of hands holding a dove',
  },
];

export const DEFAULT_ARTWORK = 0;
