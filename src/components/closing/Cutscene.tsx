import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import { currentVerdict, debugging, fullTier, settle } from './touch/device';
import { loadHandArt, type TouchRest } from './touch/hands';
import { SCREEN_END } from './touch/performance';
import { createTouchRenderer, openAt, type Tier, type TouchRenderer } from './touch/renderer';
import { film } from './touch/video';

export type { HandPose, TouchRest } from './touch/hands';

const MAX_FRAME = 1 / 20; // a hidden tab or a slow frame must not skip the touch
const SETTLE = 0.14; // how far back the studio starts before it comes to rest

interface CutsceneProps {
  rest: TouchRest;
  onDone: () => void;
}

// One-shot cutscene: both hands reach and touch on the ember, the surface
// breaks into dust and the studio comes forward. Plays live where the device
// can hold it and as a video where it cannot, and always ends in the studio.
export function Cutscene({ rest, onDone }: CutsceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  // Under reduced motion the touch goes straight to the studio.
  const reduced = useRef(prefersReducedMotion()).current;

  useLayoutEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const studio = document.getElementById('studio');
    let renderer: TouchRenderer | null = null;
    let video: HTMLVideoElement | null = null;
    let frame = 0;
    let filmFrame = 0;
    let finished = false;
    let filming = false;
    const timers: number[] = [];
    const later = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const finish = () => {
      if (finished) return;
      finished = true;
      onDoneRef.current();
    };
    const note = (text: string) => {
      if (noteRef.current) noteRef.current.textContent = text;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    // Phone toolbars resize the page on their own; only a real change ends it.
    const size = { w: window.innerWidth, h: window.innerHeight };
    const onResize = () => {
      if (window.innerWidth !== size.w || Math.abs(window.innerHeight - size.h) > size.h * 0.2) finish();
    };

    // Focus the dialog itself: skip is one Tab away without a ring over the scene.
    root.focus({ preventScroll: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);

    // `from` is the moment the live scene reached, when it hands over midway.
    // `otherwise` runs if the video cannot play on this device.
    const playFilm = (from: number, otherwise: () => void) => {
      const { box, video: player, paint } = film(rest.meet);
      video = player;
      root.appendChild(box);
      let started = false;
      let failed = false;
      const fail = () => {
        if (failed || finished || started) return;
        failed = true;
        box.remove();
        video = null;
        otherwise();
      };
      // Keeps the holes and the studio behind them in step with the film.
      const follow = () => {
        if (finished) return;
        paint?.();
        if (studio) studio.style.transform = `scale(${1 + SETTLE * (1 - openAt(player.currentTime))})`;
        filmFrame = requestAnimationFrame(follow);
      };
      const begin = () => {
        if (failed || finished) return;
        if (from) player.currentTime = from;
        player.play().then(() => {
          if (failed || finished) return;
          started = true;
          filming = true;
          if (studio) studio.style.transformOrigin = `${rest.meet.x}px ${rest.meet.y}px`;
          if (paint) follow();
          box.classList.add('cut__film--on');
          later(300, () => {
            cancelAnimationFrame(frame);
            canvas.style.visibility = 'hidden';
            // From here the film's own holes show the studio.
            if (paint) root.style.background = 'transparent';
          });
          // A stalled download must not strand the visitor.
          later((SCREEN_END - from) * 1000 + 4000, finish);
          note(`video. ${currentVerdict().why}`);
        }, fail);
      };
      player.addEventListener('error', fail);
      player.addEventListener('ended', () => {
        if (paint) {
          finish();
          return;
        }
        // Without WebGL there are no holes, so the bare ground lifts off instead.
        canvas.style.visibility = 'hidden';
        root.classList.add('cut--leaving');
        later(450, finish);
      });
      // Ask to play at once: iOS will not load a video until it is asked.
      begin();
      later(3500, fail);
    };

    const playLive = (tier: Tier) => {
      loadHandArt()
        .then((art) => {
          if (finished) return;
          renderer = createTouchRenderer(canvas, art, rest, tier);
          if (studio) studio.style.transformOrigin = `${rest.meet.x}px ${rest.meet.y}px`;
          let seconds = 0;
          let last: number | null = null;
          let handedOver = false;
          const gaps: number[] = [];
          const loop = (now: number) => {
            if (finished || filming) return;
            const gap = last === null ? 0 : now - last;
            seconds += Math.min(MAX_FRAME, gap / 1000);
            last = now;
            const open = renderer?.render(seconds) ?? 1;
            root.style.background = 'transparent';
            if (studio) studio.style.transform = `scale(${1 + SETTLE * (1 - Math.min(1, open))})`;

            // Only a real crawl hands over to the video: under 11 frames a second
            // for a sustained stretch, not one hitch.
            if (gap && seconds > 0.4 && !document.hidden) gaps.push(gap);
            if (!handedOver && gaps.length >= 8) {
              const recent = gaps.slice(-20).sort((a, b) => a - b);
              const middle = recent[recent.length >> 1];
              const forced = currentVerdict().why === 'forced by the address';
              if (!forced && seconds < 4.4 && ((gaps.length >= 20 && middle > 90) || middle > 200)) {
                handedOver = true;
                settle({ mode: 'video', why: `live ran at ${middle.toFixed(0)} ms a frame` });
                playFilm(seconds, () => {});
              } else if (!forced && tier !== 'lite' && seconds >= SCREEN_END && middle > 40) {
                settle({ mode: 'lite', why: `live ran at ${middle.toFixed(0)} ms a frame` });
              }
              note(`${tier}. ${middle.toFixed(0)} ms a frame`);
            }
            if (seconds >= SCREEN_END) finish();
            else frame = requestAnimationFrame(loop);
          };
          frame = requestAnimationFrame(loop);
        })
        // Without the art or WebGL there is still the video, then the studio.
        .catch((error: unknown) => {
          console.error('cutscene', error);
          if (!video) playFilm(0, finish);
        });
    };

    const mode = currentVerdict().mode;
    if (mode === 'video') playFilm(0, () => playLive('lite'));
    else playLive(mode === 'lite' ? 'lite' : fullTier());

    return () => {
      finished = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(filmFrame);
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      video?.pause();
      video?.parentElement?.remove();
      renderer?.destroy();
      if (studio) {
        studio.style.transform = '';
        studio.style.transformOrigin = '';
      }
    };
  }, [rest, reduced]);

  if (reduced) return null;

  return (
    <div className="cut" ref={rootRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="the moment of touch">
      <canvas ref={canvasRef} className="cut__front" aria-hidden="true" />
      {debugging() && <p ref={noteRef} className="cut__note" />}
      <button type="button" className="cut__skip" onClick={() => onDoneRef.current()}>
        skip
      </button>
    </div>
  );
}
