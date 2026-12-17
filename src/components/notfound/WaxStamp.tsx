export function WaxStamp() {
  return (
    <svg className="not-found__stamp" viewBox="0 0 120 120" role="img" aria-label="wax seal">
      <defs>
        <filter id="nf-wax-edge" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="nf-wax-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 -0.32" result="speck" />
          <feComposite in="speck" in2="SourceGraphic" operator="in" result="clipped" />
          <feBlend in="clipped" in2="SourceGraphic" mode="multiply" />
        </filter>
      </defs>
      <g filter="url(#nf-wax-edge)">
        <path
          d="M60 7 C85 4 112 22 113 55 C115 86 93 114 59 114 C27 113 6 90 7 57 C8 27 33 8 60 7 Z"
          fill="#a4282e"
        />
        <circle cx="60" cy="60" r="39" fill="none" stroke="rgba(241, 238, 231, 0.42)" strokeWidth="2.4" />
        <circle cx="60" cy="60" r="34" fill="rgba(0, 0, 0, 0.1)" />
      </g>
      <g filter="url(#nf-wax-grain)">
        <path
          d="M60 7 C85 4 112 22 113 55 C115 86 93 114 59 114 C27 113 6 90 7 57 C8 27 33 8 60 7 Z"
          fill="#a4282e"
        />
      </g>
      <text
        x="60"
        y="65.5"
        textAnchor="middle"
        fill="rgba(241, 238, 231, 0.82)"
        fontFamily="'Bricolage Grotesque Variable', sans-serif"
        fontSize="21"
        fontWeight="700"
        letterSpacing="0.02em"
      >
        404
      </text>
    </svg>
  );
}
