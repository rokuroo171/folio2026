import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/motion';
import { warmHome } from '../lib/preload';
import { AsciiMark, type AsciiMarkHandle } from './loader/AsciiMark';
import { Odometer, type OdometerHandle } from './loader/Odometer';
import { HERO_STILL_EVENT, signalHeroEnter, stillIsPainted } from './hero/state';

interface LoaderProps {
  onComplete: () => void;
}

const LETTERS = ['r', 'a', 'k', 'k', 'a', '.'];
const MIN_DISPLAY = 620;
// A safety cap only: the loader normally leaves when everything is ready.
const MAX_WAIT = 5000;
const READY_PAINT_FRAMES = 2;
const STAGES = 5;
const TIMING = {
  scatter: 0,
  scatterDuration: 0.26,
  scatterStagger: 0.2,
  markOut: 0.12,
  meterOut: 0.06,
  wordIn: 0.34,
  letterDuration: 0.5,
  letterStagger: 0.03,
  flightStart: 1.0,
  flightDuration: 0.64,
  crossfade: 0.1,
} as const;
const FLIGHT_END = TIMING.flightStart + TIMING.flightDuration;
const LANDING_AT = FLIGHT_END - TIMING.crossfade;
const HANDOFF_TIMEOUT = (FLIGHT_END + 0.14) * 1000;

export function Loader({ onComplete }: LoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const asciiRef = useRef<AsciiMarkHandle>(null);
  const odometerRef = useRef<OdometerHandle>(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const [reduced] = useState(() => prefersReducedMotion());

  // Reduced motion skips the loader entirely.
  useEffect(() => {
    if (!reduced) return;
    document.documentElement.removeAttribute('data-boot');
    completeRef.current();
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const mark = markRef.current;
    const meter = meterRef.current;
    const wordmark = wordmarkRef.current;
    const word = wordRef.current;
    if (!mark || !meter || !wordmark || !word) return;

    let killed = false;
    let raf = 0;
    let handed = false;
    let finished = false;
    let timeline: gsap.core.Timeline | null = null;
    let flightDeadline = 0;
    let handoffFrame = 0;
    let last = performance.now();
    let settledAt = 0;
    const started = performance.now();
    let display = 0;
    let target = 0;
    const done = new Set<string>();
    let heroWord: HTMLElement | null = null;

    const restoreHeroWord = () => {
      if (!heroWord) return;
      gsap.killTweensOf(heroWord);
      heroWord.style.opacity = '';
      heroWord = null;
    };

    const finishOnResize = () => {
      timeline?.progress(1);
    };

    const reveal = () => {
      if (killed || finished) return;
      finished = true;
      window.clearTimeout(flightDeadline);
      window.removeEventListener('resize', finishOnResize);
      window.removeEventListener('orientationchange', finishOnResize);
      restoreHeroWord();
      document.documentElement.removeAttribute('data-boot');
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

    const handOff = () => {
      if (killed || handed) return;
      handed = true;
      window.clearTimeout(watchdog);
      cancelAnimationFrame(raf);
      odometerRef.current?.set(100);
      asciiRef.current?.set(100);
      display = 100;

      const source = word.getBoundingClientRect();
      heroWord = document.querySelector<HTMLElement>('[data-hero-wordmark]');
      const destination = heroWord?.getBoundingClientRect();
      const canLand = Boolean(destination && destination.width > 0 && source.width > 0);
      if (heroWord) heroWord.style.opacity = '0';

      timeline = gsap.timeline({ onComplete: reveal });
      window.addEventListener('resize', finishOnResize);
      window.addEventListener('orientationchange', finishOnResize);

      const glyphs = Array.from(mark.querySelectorAll<HTMLElement>('.ascii__cell')).filter(
        (cell) => cell.textContent,
      );
      if (glyphs.length) {
        timeline.to(
          glyphs,
          {
            opacity: 0,
            scale: 0.35,
            x: () => (Math.random() - 0.5) * 44,
            y: () => -10 - Math.random() * 44,
            rotation: () => (Math.random() - 0.5) * 36,
            duration: TIMING.scatterDuration,
            ease: 'power2.in',
            stagger: { amount: TIMING.scatterStagger, from: 'center' },
          },
          TIMING.scatter,
        );
      }
      timeline.to(mark, { opacity: 0, duration: 0.22, ease: 'none' }, TIMING.markOut);
      timeline.to(meter, { opacity: 0, y: 20, duration: 0.32, ease: 'power2.in' }, TIMING.meterOut);

      const letters = Array.from(word.querySelectorAll<HTMLElement>('.loader__wordmark-letter'));
      timeline.fromTo(
        letters,
        { yPercent: 112, opacity: 1 },
        {
          yPercent: 0,
          duration: TIMING.letterDuration,
          ease: 'power4.out',
          stagger: TIMING.letterStagger,
        },
        TIMING.wordIn,
      );

      // The hero stays covered while the wordmark travels, then enters as the
      // wordmark lands.
      timeline.call(signalHeroEnter, [], LANDING_AT);

      if (canLand && heroWord && destination) {
        const scale = destination.width / source.width;
        const dx = destination.left + destination.width / 2 - (source.left + source.width / 2);
        const dy = destination.top + destination.height / 2 - (source.top + source.height / 2);
        gsap.set(word, { transformOrigin: '50% 50%' });
        timeline.to(
          word,
          { x: dx, scale, duration: TIMING.flightDuration, ease: 'power2.inOut' },
          TIMING.flightStart,
        );
        timeline.to(
          word,
          { y: dy, duration: TIMING.flightDuration, ease: 'power4.inOut' },
          TIMING.flightStart,
        );
        timeline.to(
          heroWord,
          { opacity: 1, duration: TIMING.crossfade, ease: 'none' },
          LANDING_AT,
        );
        timeline.to(word, { opacity: 0, duration: TIMING.crossfade, ease: 'none' }, LANDING_AT);
      } else {
        timeline.to(wordmark, { opacity: 0, duration: 0.3, ease: 'power2.in' }, TIMING.flightStart + 0.2);
      }

      flightDeadline = window.setTimeout(() => timeline?.progress(1), HANDOFF_TIMEOUT);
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
        else if (now - settledAt > 140 && now - started > MIN_DISPLAY) {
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
    document.fonts.load('italic 500 1em "Bodoni Moda"')
      .then(() => bump('serif'))
      .catch(() => bump('serif'));
    // Only the home page has heavy things to prepare.
    if (window.location.pathname === '/') void warmHome().then(() => bump('home'));
    else bump('home');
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
      restoreHeroWord();
      // StrictMode remounts effects in development; only a finished pass may
      // release the boot cover here.
      if (finished) document.documentElement.removeAttribute('data-boot');
      window.removeEventListener('resize', finishOnResize);
      window.removeEventListener('orientationchange', finishOnResize);
      window.removeEventListener('pointerdown', finishOnInput, true);
      window.removeEventListener('wheel', finishOnInput);
      window.removeEventListener('touchstart', finishOnInput);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener(HERO_STILL_EVENT, onStill);
      overlayRef.current = null;
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div ref={overlayRef} className="loader" aria-hidden="true">
      <span ref={markRef} className="loader__mark">
        <AsciiMark ref={asciiRef} />
      </span>
      <span ref={wordmarkRef} className="loader__wordmark">
        <span ref={wordRef} className="loader__wordmark-word">
          {LETTERS.map((letter, index) => (
            <span key={`${letter}-${index}`} className="loader__wordmark-slot">
              <span className="loader__wordmark-letter">{letter}</span>
            </span>
          ))}
        </span>
      </span>
      <span ref={meterRef} className="loader__meter">
        <Odometer ref={odometerRef} />
      </span>
    </div>
  );
}
