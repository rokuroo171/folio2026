export type Tool = 'charcoal' | 'stylus';

interface TrayProps {
  tool: Tool;
  stylusVisible: boolean;
  onSelect: (tool: Tool) => void;
}

export function Tray({ tool, stylusVisible, onSelect }: TrayProps) {
  return (
    <div className="not-found__tray" role="group" aria-label="rubbing tools">
      <button
        type="button"
        className={`not-found__tool${tool === 'charcoal' ? ' is-active' : ''}`}
        aria-pressed={tool === 'charcoal'}
        aria-label="charcoal stick"
        onClick={() => onSelect('charcoal')}
      >
        <svg className="not-found__tool-glyph" viewBox="0 0 64 64" aria-hidden="true">
          <g transform="rotate(38 32 32)">
            <path
              d="M32 58 L25.5 46 L25.5 12 Q25.5 8.5 29 8.5 L35 8.5 Q38.5 8.5 38.5 12 L38.5 46 Z"
              fill="#232019"
              stroke="rgba(241, 238, 231, 0.86)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M32 58 L25.5 46 L38.5 46 Z" fill="#0d0d0b" />
            <path d="M30 15 L29 38" stroke="rgba(241, 238, 231, 0.24)" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        </svg>
        <span className="not-found__tool-name">charcoal</span>
      </button>
      {stylusVisible && (
        <button
          type="button"
          className={`not-found__tool not-found__tool--stylus${tool === 'stylus' ? ' is-active' : ''}`}
          aria-pressed={tool === 'stylus'}
          aria-label="pixel stylus"
          onClick={() => onSelect('stylus')}
        >
          <svg className="not-found__tool-glyph" viewBox="0 0 64 64" aria-hidden="true">
            <g transform="rotate(38 32 32)">
              <path
                d="M32 58 L28.6 48 L28.6 11 Q28.6 8.5 31 8.5 L33 8.5 Q35.4 8.5 35.4 11 L35.4 48 Z"
                fill="#1c1b18"
                stroke="rgba(241, 238, 231, 0.86)"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path d="M32 58 L28.6 48 L35.4 48 Z" fill="#f1eee7" />
              <rect x="29.8" y="15" width="4.4" height="4.4" fill="#f1eee7" />
              <rect x="26.6" y="25" width="3.4" height="3.4" fill="rgba(241, 238, 231, 0.72)" />
              <rect x="33.6" y="33" width="2.8" height="2.8" fill="rgba(241, 238, 231, 0.55)" />
            </g>
          </svg>
          <span className="not-found__tool-name">stylus</span>
        </button>
      )}
    </div>
  );
}
