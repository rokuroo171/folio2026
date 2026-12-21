import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

export interface AsciiMarkHandle {
  set: (value: number) => void;
}

const COLS = 38;
const ROWS = 10;
const CELL = 9;
const GLYPHS = ['%', '#', '*', '+', '=', '-', ':', '.', '%', '#', '*', '+'];

interface MaskCell {
  index: number;
  glyph: string;
  order: number;
}

function buildMask(): number[] {
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const text = 'rakka.';
  let size = 70;
  ctx.font = `700 ${size}px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif`;
  const width = ctx.measureText(text).width || 1;
  size = Math.floor(size * ((canvas.width * 0.97) / width));
  ctx.font = `700 ${size}px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif`;
  ctx.fillText(text, (canvas.width - ctx.measureText(text).width) / 2, canvas.height * 0.52);

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const on: number[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      let hits = 0;
      for (let y = 1; y < CELL; y += 2) {
        for (let x = 1; x < CELL; x += 2) {
          const px = col * CELL + x;
          const py = row * CELL + y;
          if (data[(py * canvas.width + px) * 4 + 3] > 120) hits += 1;
        }
      }
      if (hits >= 3) on.push(row * COLS + col);
    }
  }
  return on;
}

export const AsciiMark = forwardRef<AsciiMarkHandle>(function AsciiMark(_props, ref) {
  const [mask, setMask] = useState<number[]>(buildMask);
  const gridRef = useRef<HTMLSpanElement>(null);
  const cellsRef = useRef<HTMLSpanElement[]>([]);
  const lastCount = useRef(-1);
  const pending = useRef<number | null>(null);

  useEffect(() => {
    let alive = true;
    const run = () => {
      if (alive) setMask(buildMask());
    };
    document.fonts
      .load('700 70px "Bricolage Grotesque Variable"')
      .then(run)
      .catch(run);
    return () => {
      alive = false;
    };
  }, []);

  const cells = useMemo(() => {
    const rand = (n: number) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const on = new Set(mask);
    const list: Array<MaskCell | null> = Array.from({ length: COLS * ROWS }, (_, index) =>
      on.has(index)
        ? {
            index,
            glyph: GLYPHS[Math.floor(rand(index + 1) * GLYPHS.length)],
            order: (index % COLS) + rand(index + 7) * 6,
          }
        : null,
    );
    const ordered = list.filter((cell): cell is MaskCell => Boolean(cell)).sort((a, b) => a.order - b.order);
    return { list, ordered };
  }, [mask]);

  const apply = (value: number) => {
    const total = cells.ordered.length;
    if (!total) {
      pending.current = value;
      return;
    }
    pending.current = null;
    const count = Math.round((Math.max(0, Math.min(100, value)) / 100) * total);
    if (count === lastCount.current) return;
    const previous = lastCount.current;
    lastCount.current = count;
    if (previous < 0) {
      for (let i = 0; i < count; i++) {
        const cell = cells.ordered[i];
        const node = cellsRef.current[cell.index];
        if (node) node.textContent = cell.glyph;
      }
      return;
    }
    if (count < previous) {
      for (let i = count; i < previous; i++) {
        const node = cellsRef.current[cells.ordered[i].index];
        if (node) node.textContent = '';
      }
    } else {
      for (let i = previous; i < count; i++) {
        const cell = cells.ordered[i];
        const node = cellsRef.current[cell.index];
        if (node) node.textContent = cell.glyph;
      }
    }
  };

  useEffect(() => {
    lastCount.current = -1;
    const grid = gridRef.current;
    if (!grid) return;
    cellsRef.current = Array.from(grid.querySelectorAll<HTMLSpanElement>('.ascii__cell'));
    if (pending.current !== null) apply(pending.current);
  }, [cells]);

  useImperativeHandle(ref, () => ({ set: apply }), [cells]);

  return (
    <span ref={gridRef} className="ascii" aria-hidden="true" style={{ ['--ascii-cols' as string]: COLS }}>
      {cells.list.map((_, index) => (
        <span key={index} className="ascii__cell" />
      ))}
    </span>
  );
});
