import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface OdometerHandle {
  set: (value: number) => void;
}

const ROWS = 140;
const OFFSET = 100;

// The reel reads as an odometer wheel: digits 0 to 9 descending, repeated,
// so the window (strip shifted down as the value rises) passes 0 after 9.
const DIGITS = Array.from({ length: ROWS }, (_, j) => (10 - (j % 10)) % 10);

function Reel({ stripRef }: { stripRef: React.RefObject<HTMLSpanElement | null> }) {
  return (
    <span className="odometer__reel">
      <span ref={stripRef} className="odometer__strip">
        {DIGITS.map((digit, index) => (
          <span key={index}>{digit}</span>
        ))}
      </span>
    </span>
  );
}

interface OdometerProps {
  instant?: boolean;
}

export const Odometer = forwardRef<OdometerHandle, OdometerProps>(function Odometer({ instant = false }, ref) {
  const leadStrip = useRef<HTMLSpanElement>(null);
  const tensStrip = useRef<HTMLSpanElement>(null);
  const onesStrip = useRef<HTMLSpanElement>(null);
  const leadRef = useRef<HTMLSpanElement>(null);
  const last = useRef({ lead: -1, tens: -1, ones: -1, shown: false });

  useImperativeHandle(ref, () => ({
    set(value: number) {
      const v = Math.max(0, Math.min(100, value));
      const state = last.current;
      const ones = v;
      const tens = v / 10;
      const lead = v / 100;
      if (Math.abs(ones - state.ones) > 0.0005) {
        if (onesStrip.current) onesStrip.current.style.transform = `translate3d(0, ${(ones - OFFSET).toFixed(3)}em, 0)`;
        state.ones = ones;
      }
      if (Math.abs(tens - state.tens) > 0.0005) {
        if (tensStrip.current) tensStrip.current.style.transform = `translate3d(0, ${(tens - OFFSET).toFixed(3)}em, 0)`;
        state.tens = tens;
      }
      if (Math.abs(lead - state.lead) > 0.0005) {
        if (leadStrip.current) leadStrip.current.style.transform = `translate3d(0, ${(lead - OFFSET).toFixed(3)}em, 0)`;
        state.lead = lead;
      }
      const show = v >= 99.42;
      if (show !== state.shown) {
        state.shown = show;
        if (leadRef.current) {
          if (instant) leadRef.current.style.transition = 'none';
          leadRef.current.classList.toggle('is-shown', show);
        }
      }
    },
  }), [instant]);

  return (
    <div className="odometer" aria-hidden="true">
      <span ref={leadRef} className="odometer__lead">
        <Reel stripRef={leadStrip} />
      </span>
      <Reel stripRef={tensStrip} />
      <Reel stripRef={onesStrip} />
      <span className="odometer__pct">%</span>
    </div>
  );
});
