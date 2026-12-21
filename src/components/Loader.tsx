import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/motion';
import { AsciiMark, type AsciiMarkHandle } from './loader/AsciiMark';
import { Odometer, type OdometerHandle } from './loader/Odometer';
import { brushStroke } from './loader/brush';
import {
  HERO_STILL_EVENT,
  signalReveal,
  stillIsPainted,
} from './hero/state';

interface LoaderProps {
  onComplete: () => void;
}

const MIN_DISPLAY = 500;
const MAX_WAIT = 500;
const SWEEP_DURATION = 0.9;
const HANDOFF_TIMEOUT = SWEEP_DURATION * 1000 + 120;
const WORD_REVEAL_LEAD = 0.08;
const READY_PAINT_FRAMES = 2;
const STAGES = 4;

export function Loader({ onComplete }: LoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLSpanElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const odometerWrapRef = useRef<HTMLSpanElement>(null);
  const strokeRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const asciiRef = useRef<AsciiMarkHandle>(null);
  const odometerRef = useRef<OdometerHandle>(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const [reduced] = useState(() => prefersReducedMotion());
  const strokeImage = useRef<string | null>(null);

  // Reduced motion skips the loader entirely.
  useEffect(() => {
    if (!reduced) return;
    completeRef.current();
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const overlay = overlayRef.current;
    const mark = markRef.current;
    const odo = odometerWrapRef.current;
    const stroke = strokeRef.current;
    const word = wordRef.current;
    const ground = groundRef.current;
    if (!overlay || !mark || !odo || !stroke || !word || !ground) return;

    if (!strokeImage.current) strokeImage.current = brushStroke();
    stroke.style.backgroundImage = `url(${strokeImage.current})`;

    let killed = false;
    let raf = 0;
    let handed = false;
    let finished = false;
    let timeline: gsap.core.Timeline | null = null;
    let flightDeadline = 0;
    let handoffFrame = 0;
    const finishOnResize = () => { timeline?.progress(1); };
    let last = performance.now();
    let settledAt = 0;
    const started = performance.now();
    let display = 0;
    let target = 0;
    const done = new Set<string>();
    const reveal = () => {
      if (killed || finished) return;
      finished = true;
      window.clearTimeout(flightDeadline);
      window.removeEventListener('resize', finishOnResize);
      window.removeEventListener('orientationchange', finishOnResize);
      window.dispatchEvent(new Event('hero:handoff'));
      signalReveal();
      let paintedFrames = 0;
      const completeAfterPaint = () => {
        if (killed) return;
        paintedFrames += 1;
        if (paintedFrames < READY_PAINT_FRAMES) {
          handoffFrame = requestAnimationFrame(completeAfterPaint);
          return;
        }
        completeRef.current();
      };
      handoffFrame = requestAnimationFrame(completeAfterPaint);
    };
    const finishOnInput = () => {
      if (killed || handed || finished) return;
      handOff();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab' || event.key === 'Escape') finishOnInput();
    };
    window.addEventListener('pointerdown', finishOnInput, { capture: true, once: true });
    window.addEventListener('wheel', finishOnInput, { passive: true, once: true });
    window.addEventListener('touchstart', finishOnInput, { passive: true, once: true });
    window.addEventListener('keydown', onKey, true);
    const watchdog = window.setTimeout(() => {
      if (killed || handed || target >= 100) return;
      target = 100;
    }, MAX_WAIT);

    const bump = (key: string) => {
      if (killed || done.has(key)) return;
      done.add(key);
      target = Math.max(target, (done.size / STAGES) * 100);
    };

    const handOff = () => {
      if (killed || handed) return;
      handed = true;
      window.clearTimeout(watchdog);
      cancelAnimationFrame(raf);
      odometerRef.current?.set(100);
      asciiRef.current?.set(100);
      display = 100;

      const source = word.getBoundingClientRect();
      const destination = document.querySelector<HTMLElement>('[data-hero-wordmark]')?.getBoundingClientRect();
      const style = window.getComputedStyle(word);
      const ctx = document.createElement('canvas').getContext('2d');
      let inkWidth = source.width;
      let inkOffsetX = 0;
      let inkOffsetY = 0;
      if (ctx && baselineRef.current) {
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const metrics = ctx.measureText('rakka.');
        inkWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight || source.width;
        inkOffsetX = source.left + (metrics.actualBoundingBoxRight - metrics.actualBoundingBoxLeft) / 2 - (source.left + source.width / 2);
        inkOffsetY = baselineRef.current.getBoundingClientRect().top + (metrics.actualBoundingBoxDescent - metrics.actualBoundingBoxAscent) / 2 - (source.top + source.height / 2);
      }
      const scale = destination && inkWidth > 0 ? destination.width / inkWidth : 1;
      const landing = destination && destination.width > 0 && inkWidth > 0
        ? {
            x: destination.left + destination.width / 2 - (source.left + source.width / 2) - inkOffsetX * scale,
            y: destination.top + destination.height / 2 - (source.top + source.height / 2) - inkOffsetY * scale,
            scale,
          }
        : null;

      timeline = gsap.timeline({
        onComplete: reveal,
      });
      window.addEventListener('resize', finishOnResize);
      window.addEventListener('orientationchange', finishOnResize);
      timeline.to(
        [mark, odo],
        { clipPath: 'inset(0 0 0 100%)', duration: SWEEP_DURATION, ease: 'power2.inOut' },
        0,
      );
      timeline.fromTo(
        stroke,
        { xPercent: -128 },
        { xPercent: 128, duration: SWEEP_DURATION, ease: 'power2.inOut' },
        0,
      );
      if (landing) {
        timeline.fromTo(
          word,
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0)', duration: SWEEP_DURATION - WORD_REVEAL_LEAD, ease: 'power2.inOut' },
          WORD_REVEAL_LEAD,
        );
        timeline.to(word, { ...landing, duration: SWEEP_DURATION - WORD_REVEAL_LEAD, ease: 'power2.inOut' }, WORD_REVEAL_LEAD);
        timeline.to(ground, { clipPath: 'inset(0 0 0 100%)', duration: SWEEP_DURATION, ease: 'power2.inOut' }, 0);
      } else {
        timeline.to(ground, { clipPath: 'inset(0 0 0 100%)', duration: SWEEP_DURATION, ease: 'power2.inOut' }, 0);
      }
      flightDeadline = window.setTimeout(() => timeline?.progress(1), HANDOFF_TIMEOUT);
    };

    const tick = (now: number) => {
      if (killed) return;
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (display < target) {
        const rate = target - display > 14 ? 7.5 : 4.4;
        display += (target - display) * (1 - Math.exp(-dt * rate));
        if (target - display < 0.03) display = target;
      }
      odometerRef.current?.set(display);
      asciiRef.current?.set(display);

      if (target >= 100 && display > 99.25) {
        if (!settledAt) settledAt = now;
        else if (now - settledAt > 150 && now - started > MIN_DISPLAY) {
          handOff();
          return;
        }
      } else {
        settledAt = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    document.fonts.load('700 1em "Bricolage Grotesque Variable"')
      .then(() => bump('fonts'))
      .catch(() => bump('fonts'));
    import('./HeroScene')
      .then(() => bump('scene'))
      .catch(() => bump('scene'));
    const onStill = () => bump('still');
    if (stillIsPainted()) bump('still');
    else window.addEventListener(HERO_STILL_EVENT, onStill, { once: true });
    document.fonts.load('500 1em "Hanken Grotesk Variable"')
      .then(() => bump('navigation'))
      .catch(() => bump('navigation'));

    return () => {
      killed = true;
      window.clearTimeout(watchdog);
      window.clearTimeout(flightDeadline);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(handoffFrame);
      timeline?.kill();
      window.removeEventListener('resize', finishOnResize);
      window.removeEventListener('orientationchange', finishOnResize);
      window.removeEventListener('pointerdown', finishOnInput, true);
      window.removeEventListener('wheel', finishOnInput);
      window.removeEventListener('touchstart', finishOnInput);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener(HERO_STILL_EVENT, onStill);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div ref={overlayRef} className="loader" aria-hidden="true" style={{ backgroundColor: 'transparent', pointerEvents: 'none' }}>
      <span ref={groundRef} style={{ position: 'absolute', inset: 0, backgroundColor: 'var(--ground)', clipPath: 'inset(0)' }} />
      <span ref={markRef} className="loader__mark" style={{ clipPath: 'inset(0)' }}>
        <AsciiMark ref={asciiRef} />
      </span>
      <span className="loader__wordmark" style={{ clipPath: 'none', pointerEvents: 'none' }}>
        <span ref={wordRef} style={{ display: 'inline-block', transformOrigin: 'center', clipPath: 'inset(0 100% 0 0)', letterSpacing: 0 }}>rakka.<span ref={baselineRef} style={{ display: 'inline-block', width: 0, height: 0, verticalAlign: 'baseline' }} /></span>
      </span>
      <span ref={strokeRef} className="loader__stroke" />
      <span ref={odometerWrapRef} className="loader__meter">
        <Odometer ref={odometerRef} />
      </span>
    </div>
  );
}
