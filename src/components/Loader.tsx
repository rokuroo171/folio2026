import { useEffect, useRef, useState, type RefObject } from 'react';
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
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
  onComplete: () => void;
}

const MIN_DISPLAY = 680;
const STAGES = 4;

export function Loader({ onComplete }: LoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const odometerWrapRef = useRef<HTMLSpanElement>(null);
  const strokeRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const asciiRef = useRef<AsciiMarkHandle>(null);
  const odometerRef = useRef<OdometerHandle>(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const [reduced] = useState(() => prefersReducedMotion());
  const strokeImage = useRef<string | null>(null);

  useEffect(() => {
    if (reduced) {
      completeRef.current();
      return;
    }
    const overlay = overlayRef.current;
    const mark = markRef.current;
    const odo = odometerWrapRef.current;
    const stroke = strokeRef.current;
    const word = wordRef.current;
    if (!overlay || !mark || !odo || !stroke || !word) return;

    if (!strokeImage.current) strokeImage.current = brushStroke();
    stroke.style.backgroundImage = `url(${strokeImage.current})`;

    let killed = false;
    let raf = 0;
    let handed = false;
    let timeline: gsap.core.Timeline | null = null;
    let last = performance.now();
    let settledAt = 0;
    const started = performance.now();
    let display = 0;
    let target = 0;
    const done = new Set<string>();

    const bump = (key: string) => {
      if (killed || done.has(key)) return;
      done.add(key);
      target = (done.size / STAGES) * 100;
    };

    const handOff = () => {
      if (killed || handed) return;
      handed = true;
      cancelAnimationFrame(raf);
      odometerRef.current?.set(100);
      asciiRef.current?.set(100);
      display = 100;

      timeline = gsap.timeline({
        onComplete: () => {
          if (!killed) completeRef.current();
        },
      });
      timeline.to([mark, odo], { opacity: 0, duration: 0.22, ease: 'power1.out' }, 0);
      timeline.fromTo(stroke, { xPercent: -128 }, { xPercent: 128, duration: 0.82, ease: 'power2.inOut' }, 0);
      timeline.fromTo(
        word,
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 0.74, ease: 'power2.inOut' },
        0.1,
      );
      timeline.call(() => {
        signalReveal();
        overlay.style.pointerEvents = 'none';
      }, undefined, 0.84);
      timeline.to(overlay, { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 0.84);
    };

    const tick = (now: number) => {
      if (killed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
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
        else if (now - settledAt > 150 && now - started > MIN_DISPLAY) handOff();
      } else {
        settledAt = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    document.fonts.ready
      .then(() => bump('fonts'))
      .catch(() => bump('fonts'));
    import('./HeroScene')
      .then(() => bump('scene'))
      .catch(() => bump('scene'));
    const onStill = () => bump('still');
    if (stillIsPainted()) bump('still');
    else window.addEventListener(HERO_STILL_EVENT, onStill, { once: true });
    const onLoad = () => bump('load');
    if (document.readyState === 'complete') bump('load');
    else window.addEventListener('load', onLoad, { once: true });

    return () => {
      killed = true;
      cancelAnimationFrame(raf);
      timeline?.kill();
      window.removeEventListener('load', onLoad);
      window.removeEventListener(HERO_STILL_EVENT, onStill);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div ref={overlayRef} className="loader" aria-hidden="true">
      <span ref={markRef} className="loader__mark">
        <AsciiMark ref={asciiRef} />
      </span>
      <span ref={wordRef} className="loader__wordmark">
        rakka.
      </span>
      <span ref={strokeRef} className="loader__stroke" />
      <span ref={odometerWrapRef} className="loader__meter">
        <Odometer ref={odometerRef} />
      </span>
    </div>
  );
}
