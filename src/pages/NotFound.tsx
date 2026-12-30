import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { Artwork } from '../data/artworks';
import { loadSources, makePlate, type Plate } from '../lib/lostDrawing';
import { prefersReducedMotion } from '../lib/motion';

const today = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '.');

function readable(pathname: string) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

// 404: nobody drew this page, so the wrong address draws it.
export function NotFound() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plateRef = useRef<Plate | null>(null);
  const [typed, setTyped] = useState(() => readable(pathname));
  const [failed, setFailed] = useState(false);
  const address = typed.trim().slice(0, 60) || '/';

  useEffect(() => setTyped(readable(pathname)), [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return;
    const still = prefersReducedMotion();
    let dead = false;
    let frame = 0;
    let start = 0;
    let pointer: [number, number] | null = null;
    let visible = true;

    const build = async () => {
      const [sources] = await Promise.all([loadSources(), document.fonts.load('600 7px "JetBrains Mono Variable"').catch(() => [])]);
      if (dead) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      plateRef.current = makePlate(sources, address, w, h, dpr);
      start = 0;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    const tick = (now: number) => {
      const plate = plateRef.current;
      if (!plate) return;
      start ||= now;
      plate.frame(c, now - start, pointer, still);
      frame = !still && visible ? requestAnimationFrame(tick) : 0;
    };
    const where = (event: PointerEvent): [number, number] => {
      const box = canvas.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top];
    };
    const point = (event: PointerEvent) => (pointer = where(event));
    const strike = (event: PointerEvent) => {
      pointer = where(event);
      if (!still) plateRef.current?.burst(pointer);
    };
    const rest = () => (pointer = null);
    canvas.addEventListener('pointermove', point);
    canvas.addEventListener('pointerdown', strike);
    canvas.addEventListener('pointerleave', rest);
    canvas.addEventListener('pointercancel', rest);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && plateRef.current) frame = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    let timer = 0;
    let size = `${canvas.clientWidth}x${canvas.clientHeight}`;
    const ro = new ResizeObserver(() => {
      const next = `${canvas.clientWidth}x${canvas.clientHeight}`;
      if (next === size) return;
      size = next;
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 200);
    });
    ro.observe(canvas);
    // Typing waits a beat before drawing again.
    const first = window.setTimeout(() => {
      build().catch(() => setFailed(true));
    }, plateRef.current ? 350 : 0);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(first);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', point);
      canvas.removeEventListener('pointerdown', strike);
      canvas.removeEventListener('pointercancel', rest);
      canvas.removeEventListener('pointerleave', rest);
    };
  }, [address]);

  /** The drawing as a print, signed with the address that made it. */
  const print = () => {
    const art = canvasRef.current;
    if (!art || !art.width) return null;
    const out = document.createElement('canvas');
    const k = Math.min(1, 1800 / art.width);
    const w = Math.round(art.width * k);
    const h = Math.round(art.height * k);
    const foot = Math.round(w * 0.085);
    out.width = w;
    out.height = h + foot;
    const c = out.getContext('2d');
    if (!c) return null;
    c.fillStyle = '#0e0e0d';
    c.fillRect(0, 0, w, h + foot);
    c.drawImage(art, 0, 0, w, h);
    c.fillStyle = '#f1eee7';
    c.textBaseline = 'middle';
    c.font = `italic ${Math.round(foot * 0.34)}px "Bodoni Moda", serif`;
    c.fillText('nobody drew this page', foot * 0.5, h + foot * 0.4);
    c.textAlign = 'right';
    c.fillStyle = '#8e8a82';
    c.font = `${Math.round(foot * 0.24)}px "Hanken Grotesk Variable", sans-serif`;
    c.fillText(`${address.slice(0, 40)}   edition of 1   ${today()}   rakka.`, w - foot * 0.5, h + foot * 0.4);
    return { src: out.toDataURL('image/png'), width: out.width, height: out.height };
  };
  const keep = () => {
    const picture = print();
    if (!picture) return;
    const link = document.createElement('a');
    link.download = 'nobody drew this page.png';
    link.href = picture.src;
    link.click();
  };
  const hang = () => {
    const picture = print();
    if (!picture) return;
    const pin: Artwork = { id: 'lost', title: 'nobody drew this page', meta: `edition of 1, ${today()}`, alt: `drawing made from the address ${address}`, note: `made by asking for ${address.slice(0, 40)}`, ...picture };
    navigate('/gallery', { state: { pin } });
  };

  return (
    <main className="lost theme-dark">
      <div className="lost__sheet">
        <canvas ref={canvasRef} className="lost__canvas" role="img" aria-label={`two hands drawn from the address ${address}, stopping just short of each other`} />
        <header className="lost__head">
          <h1>nobody drew this page.</h1>
          <p>404. your address drew this instead. the hands keep trying. click to scatter them.</p>
        </header>
        {failed && <p className="lost__failed">the drawing could not load. the ways back still work.</p>}
      </div>
      <form
        className="lost__bar"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(address.startsWith('/') ? address : `/${address}`);
        }}
      >
        <label>
          edition of 1, from
          <input value={typed} maxLength={60} spellCheck={false} autoComplete="off" autoCapitalize="off" onChange={(event) => setTyped(event.target.value)} />
        </label>
        <button type="button" className="studio__button" onClick={keep}>keep this drawing</button>
        <button type="button" className="studio__button" onClick={hang}>lay it on the studio table</button>
      </form>
      <nav className="lost__ways" aria-label="ways back">
        <Link to="/">home</Link>
        <Link to="/#work">work</Link>
        <Link to="/gallery">studio</Link>
      </nav>
    </main>
  );
}
