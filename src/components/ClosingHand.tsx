import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';
import {
  ASCII_BOX,
  ASCII_SRC,
  ASCII_TIP,
  HAND_BOX,
  HAND_SRC,
  HAND_TIP,
  loadHandPaths,
} from './closing/art';
import { Cutscene, type HandPose, type TouchRest } from './closing/Cutscene';
import { Ember } from './closing/Ember';
import { holdScroll } from '../lib/scroll';
import { warmHome } from '../lib/preload';
import { ArtStudio } from './ArtStudio';

gsap.registerPlugin(ScrollTrigger);

const EMBER_HIT = 56;
const SPREAD = 0.48;
const ROT = 8;
const EMBER_SCALE_MIN = 0.5;

const HAND_TIP_X = `${(HAND_TIP.x * 100).toFixed(2)}%`;
const HAND_TIP_Y = `${(HAND_TIP.y * 100).toFixed(2)}%`;
const ASCII_TIP_X = `${(ASCII_TIP.x * 100).toFixed(2)}%`;
const ASCII_TIP_Y = `${(ASCII_TIP.y * 100).toFixed(2)}%`;

function meetGap(width: number) {
  return Math.min(76, Math.max(40, width * 0.05));
}

// The closing: two hands that come close but never touch, one red ember held in
// the gap. Touch runs the one-shot cutscene; the art side opens behind it and
// never closes again.
export function ClosingHand() {
  const wrapRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const adamRef = useRef<HTMLDivElement>(null);
  const godRef = useRef<HTMLDivElement>(null);
  const emberRef = useRef<HTMLSpanElement>(null);
  const studioRef = useRef<HTMLElement>(null);
  const releaseRef = useRef<(() => void) | null>(null);
  const [handPaths, setHandPaths] = useState<string[] | null>(null);
  const [cutPose, setCutPose] = useState<TouchRest | null>(null);
  const [cutting, setCutting] = useState(false);
  const [opened, setOpened] = useState(false);
  const reduced = useRef(prefersReducedMotion()).current;

  useEffect(() => {
    let alive = true;
    void loadHandPaths().then((paths) => {
      if (alive) setHandPaths(paths);
    });
    const warm = new Image();
    warm.src = '/art/hands-dove.webp';
    return () => {
      alive = false;
      warm.src = '';
    };
  }, []);

  // Normally done already, under the loader.
  useEffect(() => {
    void warmHome();
  }, []);

  const pose = useCallback((p: number) => {
    const adam = adamRef.current;
    const god = godRef.current;
    const ember = emberRef.current;
    if (!adam || !god || !ember) return;
    const e = p * p * (3 - 2 * p);
    const aw = adam.offsetWidth || 1;
    const gw = god.offsetWidth || 1;
    const ah = adam.offsetHeight || 1;
    const gh = god.offsetHeight || 1;
    const gap = meetGap(window.innerWidth);
    gsap.set(adam, {
      x: -((1 - e) * aw * SPREAD + e * gap * 0.5),
      y: (1 - e) * ah * 0.22,
      rotation: (1 - e) * -ROT,
    });
    gsap.set(god, {
      x: (1 - e) * gw * SPREAD + e * gap * 0.5,
      y: -(1 - e) * gh * 0.18,
      rotation: (1 - e) * ROT,
    });
    const scale = EMBER_SCALE_MIN + e * (1 - EMBER_SCALE_MIN);
    ember.style.setProperty('--ember-scale', scale.toFixed(3));
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    // Reduced motion rests on the composed stage: both hands whole at the meet
    // point with the ember at full hit size, no scroll driver.
    pose(reduced ? 1 : 0);
    if (reduced) return;
    const trigger = ScrollTrigger.create({
      trigger: wrap,
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      onUpdate: (self) => pose(self.progress),
      onRefresh: (self) => pose(self.progress),
    });
    pose(trigger.progress);
    // The notch: arriving from above, the page settles on the composed hands.
    // Long jumps (the contact link) pass straight through.
    const notch = ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      onEnter: (self) => {
        if (self.scroll() - self.start < window.innerHeight * 0.5) holdScroll(self.start);
      },
    });
    // The home sections can change height after fonts and images load.
    // Refresh this trigger when their layout shifts the closing section.
    let frame = 0;
    let active = true;
    const refresh = () => {
      if (!active) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => trigger.refresh());
    };
    const layout = new ResizeObserver(refresh);
    const preceding = wrap.previousElementSibling;
    if (preceding) layout.observe(preceding);
    void document.fonts.ready.then(refresh);
    // Both triggers must go when the closing section does. A notch left behind
    // measures a removed element and pins the studio wherever it lands.
    const release = () => {
      active = false;
      layout.disconnect();
      cancelAnimationFrame(frame);
      trigger.kill();
      notch.kill();
      releaseRef.current = null;
    };
    releaseRef.current = release;
    return release;
  }, [pose, reduced]);

  const start = useCallback(() => {
    if (cutting || opened) return;
    releaseRef.current?.();
    const stage = stageRef.current;
    const ember = emberRef.current;
    const adam = adamRef.current;
    const god = godRef.current;
    if (reduced || !stage || !ember || !adam || !god || (handPaths !== null && handPaths.length === 0)) {
      setOpened(true);
      return;
    }
    // Read the resting stage before it hides, so the first cutscene frame lands
    // exactly on the hands already on screen.
    const emberBox = ember.getBoundingClientRect();
    const readPose = (el: HTMLDivElement): HandPose => ({
      x: Number(gsap.getProperty(el, 'x')) || 0,
      y: Number(gsap.getProperty(el, 'y')) || 0,
      rotation: Number(gsap.getProperty(el, 'rotation')) || 0,
      width: el.offsetWidth,
    });
    setCutPose({
      meet: { x: emberBox.left + emberBox.width / 2, y: emberBox.top + emberBox.height / 2 },
      charcoal: readPose(adam),
      ascii: readPose(god),
    });
    gsap.set(stage, { visibility: 'hidden' });
    setCutting(true);
  }, [cutting, opened, reduced, handPaths]);

  const reveal = useCallback(() => {
    setCutting(false);
    setOpened(true);
  }, []);

  useLayoutEffect(() => {
    if (!opened && !cutting) return;
    const studio = studioRef.current;
    if (!studio) return;
    const top = Math.max(0, studio.getBoundingClientRect().top + window.scrollY);
    window.scrollTo(0, top);
    window.dispatchEvent(new Event('scroll'));
  }, [opened, cutting]);

  // The ember that had focus is gone, so hand it to the studio once it opens.
  useEffect(() => {
    if (opened) studioRef.current?.focus({ preventScroll: true });
  }, [opened]);

  if (opened || cutting) {
    return (
      <>
        <section
          ref={studioRef}
          id="studio"
          tabIndex={-1}
          className="closing--studio"
          aria-labelledby="studio-heading"
          inert={!opened || undefined}
        >
          <h2 id="studio-heading" className="sr-only">
            studio
          </h2>
          <ArtStudio mode={opened ? undefined : 'peek'} />
        </section>
        {cutting && cutPose ? <Cutscene rest={cutPose} onDone={reveal} /> : null}
      </>
    );
  }

  return (
    <>
      <section id="closing" ref={wrapRef} className="closing" aria-labelledby="closing-heading">
        <h2 id="closing-heading" className="sr-only">
          closing hands
        </h2>
        <div ref={stageRef} className="closing__stage">
          <div ref={adamRef} className="closing__hand-wrap closing__hand-wrap--adam">
            <img
              className="closing__hand"
              src={HAND_SRC}
              width={HAND_BOX.w}
              height={HAND_BOX.h}
              alt=""
              aria-hidden="true"
              style={{ transform: `translate(-${HAND_TIP_X}, -${HAND_TIP_Y})` }}
            />
          </div>
          <div ref={godRef} className="closing__hand-wrap closing__hand-wrap--god">
            <img
              className="closing__hand"
              src={ASCII_SRC}
              width={ASCII_BOX.w}
              height={ASCII_BOX.h}
              alt=""
              aria-hidden="true"
              style={{ transform: `translate(-${ASCII_TIP_X}, -${ASCII_TIP_Y})` }}
            />
          </div>
          <span
            ref={emberRef}
            className="closing__ember"
            style={{
              position: 'absolute',
              left: 'var(--meet-x)',
              top: 'var(--meet-y)',
              width: EMBER_HIT,
              height: EMBER_HIT,
              display: 'grid',
              placeItems: 'center',
              transform: 'translate(-50%, -50%) scale(var(--ember-scale, 1))',
              zIndex: 3,
            }}
          >
            <Ember onActivate={start} reduced={reduced} />
          </span>
        </div>
      </section>
    </>
  );
}
