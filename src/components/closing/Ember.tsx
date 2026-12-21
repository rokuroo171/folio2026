import { useEffect, useRef } from 'react';

interface EmberProps {
  onActivate: () => void;
  reduced: boolean;
}

const REACH = 92; // pointer distance at which the ember starts to wake

// The ember: a small red core with a soft halo that breathes, leans toward a nearby
// pointer and brightens. The breathing loop lives in CSS; this only follows the pointer.
export function Ember({ onActivate, reduced }: EmberProps) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const btn = btnRef.current;
    if (!btn || reduced) return;
    const el = btn;

    const pointer = { x: 0, y: 0, active: false, until: 0 };
    let wake = 0;
    let leanX = 0;
    let leanY = 0;
    let visible = true;
    let running = false;
    let raf = 0;
    let last = performance.now();

    function schedule() {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function tick(now: number) {
      running = false;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const rect = el.getBoundingClientRect();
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

      const settled = target === 0 && wake === 0 && Math.abs(leanX) < 0.02 && Math.abs(leanY) < 0.02;
      if (settled) {
        el.style.setProperty('--wake', '0');
        el.style.setProperty('--lean-x', '0px');
        el.style.setProperty('--lean-y', '0px');
        return;
      }

      el.style.setProperty('--wake', wake.toFixed(3));
      el.style.setProperty('--lean-x', `${leanX.toFixed(2)}px`);
      el.style.setProperty('--lean-y', `${leanY.toFixed(2)}px`);
      schedule();
    }

    const onMove = (ev: PointerEvent) => {
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      pointer.active = true;
      pointer.until = ev.pointerType === 'mouse' ? Infinity : performance.now() + 650;
      schedule();
    };
    const onLeave = () => {
      pointer.active = false;
      schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (!visible) pointer.active = false;
        else schedule();
      },
      { rootMargin: '80px' },
    );
    io.observe(el);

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
    </button>
  );
}
