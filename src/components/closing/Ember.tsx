import { useEffect, useRef } from 'react';

interface EmberProps {
  onActivate: () => void;
  reduced: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  warm: boolean;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
}

const HALF = 90; // half size of the fx canvas in css px
const REACH = 92; // pointer distance at which the ember starts to wake
const TAU = Math.PI * 2;
const rand = (a = 1, b = 0) => b + Math.random() * (a - b);

// The ember: a small red core with a soft halo that breathes, leans toward a nearby
// pointer and sheds tiny sparks while pulling in nearby dust.
export function Ember({ onActivate, reduced }: EmberProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const btn = btnRef.current;
    const canvas = canvasRef.current;
    if (!btn || !canvas) return;
    if (reduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparks: Spark[] = [];
    const motes: Mote[] = [];
    const pointer = { x: 0, y: 0, active: false, until: 0 };
    let wake = 0;
    let leanX = 0;
    let leanY = 0;
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let sparkTimer = 0.6;
    let moteAcc = 0;

    const onMove = (ev: PointerEvent) => {
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      pointer.active = true;
      pointer.until = ev.pointerType === 'mouse' ? Infinity : performance.now() + 650;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '80px' },
    );
    io.observe(btn);

    const spawnSpark = (boost: number) => {
      const a = rand(TAU);
      const r = rand(6.5, 3.5);
      sparks.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        vx: Math.cos(a) * rand(7, 2) + rand(7, -7),
        vy: -rand(30, 12) - boost * 10,
        life: 0,
        max: rand(1.7, 0.8),
        size: rand(1.9, 0.8),
        warm: Math.random() < 0.74,
      });
      if (sparks.length > 70) sparks.shift();
    };

    const spawnMote = () => {
      const a = rand(TAU);
      const r = rand(86, 56);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      const speed = rand(46, 20);
      motes.push({
        x,
        y,
        vx: (-x / r) * speed - (y / r) * rand(20, -20),
        vy: (-y / r) * speed + (x / r) * rand(20, -20),
        life: 0,
        max: rand(1.9, 1.1),
        size: rand(1.6, 0.7),
      });
      if (motes.length > 170) motes.shift();
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      if (pointer.active && now > pointer.until) pointer.active = false;
      let target = 0;
      let dirX = 0;
      let dirY = 0;
      if (pointer.active && visible) {
        const dx = pointer.x - cx;
        const dy = pointer.y - cy;
        const d = Math.hypot(dx, dy);
        if (d < REACH) {
          const k = 1 - d / REACH;
          target = k * k * (3 - 2 * k);
          if (d > 0.001) {
            dirX = dx / d;
            dirY = dy / d;
          }
        }
      }
      const ease = Math.min(1, dt * 10);
      wake += (target - wake) * ease;
      if (wake < 0.001 && target === 0) wake = 0;
      leanX += (dirX * 6.5 * wake - leanX) * Math.min(1, dt * 13);
      leanY += (dirY * 5 * wake - leanY) * Math.min(1, dt * 13);
      btn.style.setProperty('--wake', wake.toFixed(3));
      btn.style.setProperty('--lean-x', `${leanX.toFixed(2)}px`);
      btn.style.setProperty('--lean-y', `${leanY.toFixed(2)}px`);

      if (!visible) return;

      sparkTimer -= dt * (1 + wake * 1.6);
      if (sparkTimer <= 0) {
        spawnSpark(wake);
        sparkTimer = rand(1.35, 0.45);
      }
      if (wake > 0.04) {
        moteAcc += dt * (12 + 40 * wake);
        while (moteAcc >= 1) {
          spawnMote();
          moteAcc -= 1;
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.max) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy -= 7 * dt;
        s.vx += Math.sin(s.y * 0.09 + s.life * 5) * 10 * dt;
        s.vx *= 1 - 0.9 * dt;
      }
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.life += dt;
        const r = Math.hypot(m.x, m.y) || 1;
        const pull = 120;
        m.vx += (-m.x / r) * pull * dt;
        m.vy += (-m.y / r) * pull * dt;
        m.vx *= 1 - 0.6 * dt;
        m.vy *= 1 - 0.6 * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.life >= m.max || r < 5) motes.splice(i, 1);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(2, 0, 0, 2, HALF, HALF);

      for (const m of motes) {
        const u = m.life / m.max;
        const a = Math.sin(Math.PI * Math.min(1, u)) * 0.62;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = `rgba(241, 238, 231, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const s of sparks) {
        const u = s.life / s.max;
        const a = Math.pow(1 - u, 1.5) * Math.min(1, s.life / 0.06);
        if (s.warm) {
          ctx.fillStyle = `rgba(255, ${Math.round(150 - 86 * u)}, ${Math.round(104 - 64 * u)}, ${a.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(241, 238, 231, ${(a * 0.9).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - 0.35 * u), 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  return (
    <button
      ref={btnRef}
      type="button"
      className="ember"
      aria-label="touch the ember to open the studio"
      onClick={onActivate}
      style={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        height: '100%',
        padding: 0,
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <span
        className="ember__pulse"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'translate(var(--lean-x, 0px), var(--lean-y, 0px))',
        }}
      >
        <span
          className="ember__halo ember__halo--wide"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 44,
            height: 44,
            marginLeft: -22,
            marginTop: -22,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(164, 40, 46, 0.34) 0%, rgba(164, 40, 46, 0) 68%)',
          }}
        />
        <span
          className="ember__halo"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 24,
            height: 24,
            marginLeft: -12,
            marginTop: -12,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 62, 56, 0.6) 0%, rgba(164, 40, 46, 0) 70%)',
          }}
        />
        <span
          className="ember__core"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 12,
            height: 12,
            marginLeft: -6,
            marginTop: -6,
            borderRadius: '50%',
            background: 'var(--red, #a4282e)',
            boxShadow: '0 0 10px 2px rgba(164, 40, 46, 0.6)',
          }}
        />
      </span>
      <canvas
        ref={canvasRef}
        className="ember__fx"
        width={HALF * 4}
        height={HALF * 4}
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: HALF * 2,
          height: HALF * 2,
          marginLeft: -HALF,
          marginTop: -HALF,
          pointerEvents: 'none',
        }}
      />
    </button>
  );
}
