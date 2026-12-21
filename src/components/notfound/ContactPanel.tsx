import { useEffect, useRef } from 'react';
import { EMAIL, LINKEDIN } from '../../lib/rubbing';

interface ContactPanelProps {
  onClose: () => void;
}

export function ContactPanel({ onClose }: ContactPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key === 'Tab') {
        const controls = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [onClose]);

  return (
    <div
      className="not-found__scrim"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="not-found__contact"
        role="dialog"
        aria-modal="true"
        aria-label="contact"
        tabIndex={-1}
      >
        <p className="not-found__contact-line">i am available for work</p>
        <div className="not-found__contact-links">
          <a className="not-found__contact-link" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <a
            className="not-found__contact-link"
            href={LINKEDIN}
            target="_blank"
            rel="noopener noreferrer"
          >
            linkedin
          </a>
          <button type="button" className="not-found__contact-close" onClick={onClose}>
            close
          </button>
        </div>
      </div>
    </div>
  );
}
