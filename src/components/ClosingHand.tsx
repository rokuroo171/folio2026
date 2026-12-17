import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const ADAM_SRC = '/art/Hand%20Frame%201.svg';
const GOD_SRC = '/art/ASCII%20Frame%201.svg';

const ADAM_TIP_X = 0.995;
const ADAM_TIP_Y = 0.35;
const GOD_TIP_X = 0.01;
const GOD_TIP_Y = 0.42;

const SQUARE = 64;
const SHARD_COUNT = 16;

type Shard = { clip: string; x: number; y: number; rot: number; delay: number; tone: number };

function makeShards(): Shard[] {
  const out: Shard[] = [];
  const step = 360 / SHARD_COUNT;
  for (let i = 0; i < SHARD_COUNT; i++) {
    const a0 = (i * step - 90) * (Math.PI / 180);
    const a1 = ((i + 1) * step - 90) * (Math.PI / 180);
    const inner = 2 + ((i * 7) % 5);
    const outer = 68 + ((i * 37) % 30);
    const p = (angle: number, r: number) =>
      `${(50 + Math.cos(angle) * r).toFixed(2)}% ${(52 + Math.sin(angle) * r).toFixed(2)}%`;
    const clip = `polygon(${p(a0, inner)}, ${p(a0 + 0.04, outer * 0.72)}, ${p(a0, outer)}, ${p((a0 + a1) / 2, outer + 14)}, ${p(a1, outer * 0.86)}, ${p(a1 - 0.03, outer)}, ${p(a1, inner)})`;
    out.push({
      clip,
      x: Math.cos((a0 + a1) / 2) * (160 + (i % 4) * 40),
      y: 220 + (i % 5) * 60,
      rot: ((i % 2 ? 1 : -1) * (18 + (i % 3) * 14)),
      delay: (i % 5) * 0.035,
      tone: i % 4,
    });
  }
  return out;
}

function drawGrit(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.52;
  const fade = Math.max(0, 1 - t);
  ctx.fillStyle = `rgba(28, 27, 25, ${fade * 0.9})`;
  for (let i = 0; i < 420; i++) {
    const a = (i * 137.5) * (Math.PI / 180);
    const r = (i % 60) * 9 * (0.4 + t * 1.6);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r + t * t * 140;
    if (x < 0 || x > w || y < 0 || y > h) continue;
    ctx.fillRect(x, y, 1 + (i % 2), 1 + (i % 3 === 0 ? 1 : 0));
  }
}

export function ClosingHand() {
  const wrapRef = useRef<HTMLElement>(null);
  const adamRef = useRef<HTMLDivElement>(null);
  const godRef = useRef<HTMLDivElement>(null);
  const squareRef = useRef<HTMLButtonElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const shardsRef = useRef<HTMLDivElement>(null);
  const gritRef = useRef<HTMLCanvasElement>(null);
  const [opened, setOpened] = useState(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const setHands = useCallback((p: number) => {
    const adam = adamRef.current;
    const god = godRef.current;
    const square = squareRef.current;
    if (!adam || !god || !square) return;
    const e = p * p * (3 - 2 * p);
    gsap.set(adam, { xPercent: (1 - e) * -48, yPercent: (1 - e) * 22, rotation: (1 - e) * -8, opacity: 0.35 + e * 0.65 });
    gsap.set(god, { xPercent: (1 - e) * 48, yPercent: (1 - e) * -18, rotation: (1 - e) * 8, opacity: (1 - e) * 0.2 + e });
    gsap.set(square, { opacity: e > 0.55 ? 1 : 0, scale: 0.7 + e * 0.3 });
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (prefersReducedMotion()) {
      setHands(1);
      return;
    }
    const trigger = ScrollTrigger.create({
      trigger: wrap,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => setHands(self.progress),
      onRefresh: (self) => setHands(self.progress),
    });
    setHands(trigger.progress);
    return () => trigger.kill();
  }, [setHands]);

  const resetTear = useCallback(() => {
    tlRef.current?.kill();
    tlRef.current = null;
    const paper = paperRef.current;
    const shards = shardsRef.current;
    const grit = gritRef.current;
    if (paper) paper.hidden = true;
    if (shards) {
      shards.hidden = true;
      shards.replaceChildren();
    }
    if (grit) {
      grit.hidden = true;
      const ctx = grit.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, grit.width, grit.height);
    }
    if (squareRef.current) squareRef.current.style.opacity = '1';
    setOpened(false);
  }, []);

  const tear = useCallback(() => {
    const paper = paperRef.current;
    const shards = shardsRef.current;
    const grit = gritRef.current;
    if (!paper || !shards || !grit) return;
    if (opened) {
      resetTear();
      return;
    }
    setOpened(true);
    paper.hidden = false;
    shards.hidden = false;
    grit.hidden = false;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    grit.width = Math.round(w * dpr);
    grit.height = Math.round(h * dpr);
    const ctx = grit.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (prefersReducedMotion()) {
      shards.hidden = true;
      grit.hidden = true;
      if (squareRef.current) squareRef.current.style.opacity = '0';
      return;
    }

    shards.replaceChildren();
    const pieces = makeShards();
    const nodes = pieces.map((s) => {
      const el = document.createElement('div');
      el.className = `closing__shard closing__shard--t${s.tone}`;
      el.style.clipPath = s.clip;
      shards.appendChild(el);
      return el;
    });

    const state = { t: 0 };
    const tl = gsap.timeline({ onComplete: () => {
      shards.hidden = true;
      if (grit) grit.hidden = true;
    } });
    pieces.forEach((s, i) => {
      tl.to(nodes[i], {
        x: s.x,
        y: s.y,
        rotation: s.rot,
        opacity: 0,
        duration: 1.6,
        ease: 'power2.in',
      }, s.delay);
    });
    tl.to(state, {
      t: 1,
      duration: 1.6,
      ease: 'none',
      onUpdate: () => {
        if (ctx) drawGrit(ctx, w, h, state.t);
      },
    }, 0);
    tl.to(squareRef.current, { opacity: 0, duration: 0.3 }, 0);
    tlRef.current = tl;
  }, [opened, resetTear]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && opened) resetTear();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened, resetTear]);

  return (
    <section id="contact" ref={wrapRef} className="closing" aria-labelledby="closing-heading">
      <h2 id="closing-heading" className="sr-only">say hi</h2>
      <div className="closing__stage">
        <div ref={adamRef} className="closing__hand-wrap closing__hand-wrap--adam">
          <img
            className="closing__hand"
            src={ADAM_SRC}
            width={663}
            height={330}
            alt=""
            aria-hidden="true"
            style={{ transform: `translate(-${ADAM_TIP_X * 100}%, -${ADAM_TIP_Y * 100}%)` }}
          />
        </div>
        <div ref={godRef} className="closing__hand-wrap closing__hand-wrap--god">
          <img
            className="closing__hand"
            src={GOD_SRC}
            width={687}
            height={404}
            alt=""
            aria-hidden="true"
            style={{ transform: `translate(-${GOD_TIP_X * 100}%, -${GOD_TIP_Y * 100}%)` }}
          />
        </div>
        <button
          ref={squareRef}
          type="button"
          className="closing__square"
          aria-label={opened ? 'close the other side' : 'open the other side'}
          onClick={tear}
          style={{
            left: `calc(var(--meet-x) - ${SQUARE / 2}px)`,
            top: `calc(var(--meet-y) - ${SQUARE / 2}px)`,
          }}
        >
          <span className="closing__square-label">{opened ? 'close' : 'hi'}</span>
        </button>
        <div ref={paperRef} className="closing__paper" hidden aria-hidden="true" />
        <div ref={shardsRef} className="closing__shards" hidden aria-hidden="true" />
        <canvas ref={gritRef} className="closing__grit" hidden aria-hidden="true" />
      </div>
    </section>
  );
}
