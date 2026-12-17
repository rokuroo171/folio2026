import { useEffect, useRef } from 'react';
import { EMAIL, LINKEDIN } from '../../lib/rubbing';

interface ContactPanelProps {
  onClose: () => void;
}

export function ContactPanel({ onClose }: ContactPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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
