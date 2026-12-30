// Everything heavy the home page needs is fetched, decoded and warmed while
// the loader still covers it, so scrolling never has to pay for it.
import { currentVerdict, prime } from '../components/closing/touch/device';
import { loadHandArt } from '../components/closing/touch/hands';
import { warmFilm } from '../components/closing/touch/video';
import { ARTWORKS } from '../data/artworks';
import { prefersReducedMotion } from './motion';

const IMAGES = ['/work/captures/glean-site.webp', '/work/captures/raind-thunder.webp', '/work/captures/site-cover.webp', '/art/hands-dove.webp'];

let pending: Promise<unknown> | null = null;

function picture(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => {});
}

/** The hands as they will rest, sized like the stylesheet sizes them. */
function restingPose() {
  const w = window.innerWidth;
  const width = w <= 720 ? w * 0.43 : Math.min(760, Math.max(360, w * 0.46));
  const hand = { x: 0, y: 0, rotation: 0, width };
  return { meet: { x: w / 2, y: window.innerHeight / 2 }, charcoal: hand, ascii: hand };
}

async function scene() {
  if (prefersReducedMotion()) return;
  const art = await loadHandArt();
  if (currentVerdict().mode === 'video') warmFilm();
  else prime(art, restingPose());
}

/** Runs once per visit; later callers share the same promise. */
export function warmHome() {
  pending ??= Promise.all([
    ...[...IMAGES, ...ARTWORKS.map((a) => a.src)].map(picture),
    scene().catch((error: unknown) => console.error('preload', error)),
  ]);
  return pending;
}
