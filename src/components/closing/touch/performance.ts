// Acting. Times here are performance seconds; the screen clock is warped onto
// them so the timing can change without touching poses. Each hand makes one
// reach: no wind-up, no overshoot, no idle wiggle.
import { clamp, ease, type Angles } from './rig';

export const TOUCH_AT = 6.75;
export const BREAK_AT = 8.5;

// [screen seconds, performance seconds]
const KEYS = [[0, 0], [3.2, 6.75], [4, 7.9], [4.3, 8.5], [6, 12.2], [6.3, 13]] as const;
export const SCREEN_END = KEYS[KEYS.length - 1][0];

// Monotone cubic through the keys, so speed stays continuous.
export const warp = (() => {
  const x = KEYS.map((k) => k[0]);
  const y = KEYS.map((k) => k[1]);
  const h = x.slice(1).map((v, i) => v - x[i]);
  const d = h.map((span, i) => (y[i + 1] - y[i]) / span);
  const m = x.map((_, i) => (i === 0 ? d[0] : i === x.length - 1 ? d[i - 1] : 2 / (1 / d[i - 1] + 1 / d[i])));
  return (screen: number) => {
    if (screen >= SCREEN_END) return y[y.length - 1];
    let i = 0;
    while (screen > x[i + 1]) i++;
    const u = (screen - x[i]) / h[i];
    const u2 = u * u;
    const u3 = u2 * u;
    return y[i] * (2 * u3 - 3 * u2 + 1) + h[i] * m[i] * (u3 - 2 * u2 + u) + y[i + 1] * (3 * u2 - 2 * u3) + h[i] * m[i + 1] * (u3 - u2);
  };
})();

/** 0 at rest on the closing stage, 1 with the fingertips on the ember. */
export const reachAt = (t: number) => {
  const x = clamp((t - 0.4) / (TOUCH_AT - 0.4));
  return x * x * (3 - 2 * x);
};

// Joints only settle along with the reach, a few degrees at most.
export function charcoalAngles(t: number): Angles {
  const k = reachAt(t);
  const o: Angles = { hand: -1.5 * k, index0: -2 * k, index1: -3 * k, index2: -2 * k };
  for (const name of ['middle', 'ring', 'pinky']) for (let i = 0; i < 3; i++) o[name + i] = 1.2 * k;
  return o;
}

export function asciiAngles(t: number): Angles {
  const k = reachAt(t);
  const o: Angles = { hand: 1 * k };
  for (const name of ['middle', 'ring']) for (let i = 0; i < 3; i++) o[name + i] = -1.2 * k;
  return o;
}

/** One steady push toward the contact point. */
export function cameraAt(t: number, contactZoom: number) {
  return { zoom: 1 + (contactZoom - 1) * reachAt(t) + 0.07 * ease(TOUCH_AT, 9, t) };
}
