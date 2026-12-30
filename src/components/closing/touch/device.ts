// Decides how this device plays the touch: live unless it really cannot. There
// is no timed benchmark: it sent strong cards to the video whenever the page
// happened to be busy. Video is for machines with no working GPU, and for ones
// that visibly crawled while actually playing the scene.
import type { HandArt, TouchRest } from './hands';
import { createTouchRenderer, type Tier } from './renderer';

export type CutMode = 'live' | 'lite' | 'video';
export interface Verdict { mode: CutMode; why: string }

// A new key, so verdicts stored by the old benchmark are ignored.
const STORE = 'touch-cut-2';

const params = () => new URLSearchParams(window.location.search);
export const debugging = () => params().has('cutdebug');
export const fullTier = (): Tier => (window.matchMedia('(pointer: coarse)').matches ? 'coarse' : 'fine');

let verdict: Verdict | null = null;
let gpu: boolean | null = null;

/** `?cut=live|lite|video` forces a mode, for testing on a real device. */
function forced(): Verdict | null {
  const mode = params().get('cut');
  return mode === 'live' || mode === 'lite' || mode === 'video' ? { mode, why: 'forced by the address' } : null;
}

/** False when WebGL is missing or only a software fallback is on offer. */
function hardwareGraphics() {
  if (gpu === null) {
    const gl = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    gpu = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return gpu;
}

export function currentVerdict(): Verdict {
  const asked = forced();
  if (asked) return asked;
  if (verdict) return verdict;
  if (!hardwareGraphics()) return (verdict = { mode: 'video', why: 'no hardware graphics' });
  try {
    const kept = sessionStorage.getItem(STORE);
    if (kept) return (verdict = JSON.parse(kept) as Verdict);
  } catch {
    // Private windows may refuse storage.
  }
  return { mode: 'live', why: 'hardware graphics' };
}

/** Remembers what a real playback showed, for the next one. */
export function settle(next: Verdict) {
  verdict = next;
  try {
    sessionStorage.setItem(STORE, JSON.stringify(next));
  } catch {
    // Not kept between pages, which is harmless.
  }
  if (debugging()) console.info('cutscene', next.mode, next.why);
}

/** Compiles the shaders under the loader so the first real frame does not. */
export function prime(art: HandArt, rest: TouchRest) {
  if (currentVerdict().mode === 'video') return;
  const canvas = document.createElement('canvas');
  const renderer = createTouchRenderer(canvas, art, rest, fullTier());
  renderer.render(0.2);
  renderer.destroy();
  canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
}
