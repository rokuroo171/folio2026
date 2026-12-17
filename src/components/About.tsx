import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TAGLINE, type TaglineWord } from '../lib/taglinePaths';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const LINE_RATIO = 1.02;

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

  useEffect(() => {
    const root = svgRef.current;
    if (!root || !layout) return;

    const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-ink]'));
    if (paths.length === 0) return;

    const reduced = prefersReducedMotion();
    const lengths = paths.map((path) => path.getTotalLength());

    if (reduced) {
      paths.forEach((path) => {
        gsap.set(path, { strokeDasharray: 'none', strokeDashoffset: 0, fillOpacity: 1, strokeOpacity: 0 });
      });
      return;
    }

    const ctx = gsap.context(() => {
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
          start: 'top 84%',
          end: 'bottom 58%',
          scrub: 0.7,
        },
      });

      paths.forEach((path, i) => {
        const at = i * 0.16;
        timeline.to(path, { strokeDashoffset: 0, duration: 0.8, ease: 'none' }, at);
        timeline.to(path, { fillOpacity: 1, duration: 0.5, ease: 'none' }, at + 0.48);
        timeline.to(path, { strokeOpacity: 0, duration: 0.3, ease: 'none' }, at + 0.98);
      });
    }, root);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [layout]);

  return (
    <section id="about" className="about" aria-label="about">
      <div className="about__inner">
        <p className="sr-only">{TAGLINE.text}</p>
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
                        fillOpacity={0}
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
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
          i draw first and code second, though the order keeps changing. most of what i build starts as
          something i want to use myself: a notebook that feels like a night sky, a capture tool that
          skips the editor. the charcoal stays on the desk while i work.
        </p>
      </div>
    </section>
  );
}
