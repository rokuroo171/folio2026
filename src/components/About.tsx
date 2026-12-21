import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TAGLINE, type TaglineWord } from '../lib/taglinePaths';
import { prefersReducedMotion } from '../lib/motion';
import '../styles/about.css';

gsap.registerPlugin(ScrollTrigger);

const LINE_RATIO = 1.08;

interface PlacedWord {
  word: TaglineWord;
  x: number;
}

interface Line {
  baseline: number;
  words: PlacedWord[];
}

interface TaglineLayout {
  width: number;
  height: number;
  fontSize: number;
  lines: Line[];
}

function buildLayout(width: number, fontSize: number): TaglineLayout {
  const lineHeight = fontSize * LINE_RATIO;
  const gap = TAGLINE.spaceWidth * fontSize;
  const firstBaseline = fontSize * 0.82;
  const lines: Line[] = [];
  let words: PlacedWord[] = [];
  let cursor = 0;

  for (const word of TAGLINE.words) {
    const wordWidth = word.width * fontSize;
    let start = words.length === 0 ? 0 : cursor + gap;
    if (words.length > 0 && start + wordWidth > width) {
      lines.push({ baseline: firstBaseline + lines.length * lineHeight, words });
      words = [];
      cursor = 0;
      start = 0;
    }
    words.push({ word, x: start });
    cursor = start + wordWidth;
  }
  if (words.length > 0) {
    lines.push({ baseline: firstBaseline + lines.length * lineHeight, words });
  }

  if (lines.length === 2) {
    let bestSplit = 0;
    let bestDifference = Infinity;
    for (let split = 1; split < TAGLINE.words.length; split++) {
      const measure = (from: number, to: number) =>
        TAGLINE.words.slice(from, to).reduce((sum, word) => sum + word.width * fontSize, 0) +
        Math.max(0, to - from - 1) * gap;
      const first = measure(0, split);
      const second = measure(split, TAGLINE.words.length);
      if (first <= width && second <= width && Math.abs(first - second) < bestDifference) {
        bestSplit = split;
        bestDifference = Math.abs(first - second);
      }
    }
    if (bestSplit) {
      const place = (from: number, to: number, baseline: number): Line => {
        let x = 0;
        const placed = TAGLINE.words.slice(from, to).map((word) => {
          const item = { word, x };
          x += word.width * fontSize + gap;
          return item;
        });
        return { baseline, words: placed };
      };
      lines[0] = place(0, bestSplit, firstBaseline);
      lines[1] = place(bestSplit, TAGLINE.words.length, firstBaseline + lineHeight);
    }
  }

  return {
    width,
    height: firstBaseline + (lines.length - 1) * lineHeight + fontSize * 0.3,
    fontSize,
    lines,
  };
}

export function About() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lastMeasure = useRef<{ width: number; fontSize: number } | null>(null);
  const [layout, setLayout] = useState<TaglineLayout | null>(null);
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(prefersReducedMotion());
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const measure = () => {
      const width = el.clientWidth;
      const fontSize = parseFloat(getComputedStyle(el).fontSize) || 34;
      if (!width) return;
      const prev = lastMeasure.current;
      if (prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.fontSize - fontSize) < 0.5) return;
      lastMeasure.current = { width, fontSize };
      setLayout(buildLayout(width, fontSize));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const root = svgRef.current;
    if (!root || !layout) return;

    const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-ink]'));
    if (paths.length === 0) return;

    const lengths = paths.map((path) => path.getTotalLength());

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(paths, { strokeDasharray: 'none', strokeDashoffset: 0, fillOpacity: 1, strokeOpacity: 0 });
        return;
      }
      paths.forEach((path, i) => {
        gsap.set(path, {
          strokeDasharray: lengths[i],
          strokeDashoffset: lengths[i],
          fillOpacity: 0,
          strokeOpacity: 1,
        });
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 78%',
          end: 'bottom 42%',
          scrub: 0.35,
        },
      });

      const totalLength = lengths.reduce((sum, length) => sum + length, 0) || 1;
      let at = 0;
      paths.forEach((path, i) => {
        const duration = Math.max(0.035, lengths[i] / totalLength * 2);
        timeline.to(path, { strokeDashoffset: 0, duration, ease: 'none' }, at);
        timeline.set(path, { fillOpacity: 1, strokeOpacity: 0 }, at + duration);
        at += duration * 0.9;
      });
    }, root);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [layout, reduced]);

  return (
    <section id="about" className="about" aria-label="about">
      <div className="about__inner">
        <h2 className="sr-only">{TAGLINE.text}</h2>
        <div ref={wrapRef} className="about__drawn">
          {layout ? (
            <svg
              ref={svgRef}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              role="presentation"
              focusable="false"
              aria-hidden="true"
              className="about__svg"
            >
              {layout.lines.map((line, li) =>
                line.words.map(({ word, x }, wi) => {
                  let pen = x;
                  return word.glyphs.map((glyph, gi) => {
                    const left = pen + glyph.xOffset * layout.fontSize;
                    pen += glyph.advance * layout.fontSize;
                    return (
                      <path
                        key={`${li}-${wi}-${gi}`}
                        d={glyph.d}
                        data-ink
                        fill="currentColor"
                        fillOpacity={1}
                        stroke="currentColor"
                        strokeWidth={3 / layout.fontSize}
                        strokeOpacity={0}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        transform={`translate(${left} ${line.baseline}) scale(${layout.fontSize})`}
                      />
                    );
                  });
                }),
              )}
            </svg>
          ) : null}
        </div>
        <p className="about__copy">
          i build tools for collecting ideas and presenting work. with glean, notes take the shape of
          a night sky. capiro brings captures together in a curated showcase. drawing remains part
          of how i work through an idea.
        </p>
      </div>
    </section>
  );
}
