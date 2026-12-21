import type { ProjectSlug } from '../data/projects';

const captions: Record<ProjectSlug, string> = {
  glean: 'visits set a note’s brightness. notes visited together form a trail.',
  capiro: 'a capture enters the go compositor, which supplies the live preview and the png or jpeg export.',
  raind: 'four terminal weather modes, drawn from the release notes.',
  rakka: 'touching the ember turns the developer side over and reveals the art side.',
};

const stars = [
  { x: 112, y: 294, radius: 6 },
  { x: 296, y: 194, radius: 11 },
  { x: 463, y: 238, radius: 7 },
  { x: 650, y: 128, radius: 15 },
  { x: 834, y: 196, radius: 8 },
  { x: 1048, y: 111, radius: 10 },
  { x: 1092, y: 316, radius: 5 },
];

function Star({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <g className="cs-figure__star" transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-radius} Q1 -1 ${radius} 0 Q1 1 0 ${radius} Q-1 1 ${-radius} 0 Q-1 -1 0 ${-radius}Z`} />
      <circle className="cs-figure__halo" r={radius * 2.35} />
    </g>
  );
}

function GleanFigure() {
  return (
    <>
      <g className="cs-figure__trace">
        <path d="M88 322 C176 216 211 189 296 194 S394 283 463 238 559 139 650 128 742 214 834 196 975 106 1048 111" />
        <path d="M296 194 C350 143 408 96 502 95 S601 151 650 128" />
        <path d="M463 238 C527 298 595 341 694 327 S781 236 834 196" />
        <path d="M834 196 C917 232 986 295 1092 316" />
        <path className="cs-figure__trace--fine" d="M115 325 C208 261 242 237 296 194 M650 128 C692 77 775 59 852 79 M463 238 C425 311 370 348 303 355" />
      </g>
      <g className="cs-figure__starfield" aria-hidden="true">
        {stars.map((star) => <Star key={`${star.x}-${star.y}`} {...star} />)}
      </g>
      <g className="cs-figure__dust" aria-hidden="true">
        <circle cx="184" cy="135" r="2" />
        <circle cx="383" cy="336" r="2.5" />
        <circle cx="552" cy="192" r="2" />
        <circle cx="766" cy="313" r="2.5" />
        <circle cx="956" cy="186" r="2" />
      </g>
    </>
  );
}

function CapiroFigure() {
  return (
    <>
      <g className="cs-figure__trace">
        <path d="M78 241 C176 240 205 240 289 240" />
        <path d="M675 240 C784 240 821 240 900 240" />
        <path d="M675 240 C783 240 814 120 904 120" />
        <path d="M675 240 C783 240 814 360 904 360" />
        <path className="cs-figure__trace--fine" d="M88 226 C156 224 214 226 279 226 M700 254 C768 254 824 254 891 254" />
        <path d="M907 120h195 M907 240h195 M907 360h195" />
      </g>
      <g className="cs-figure__machine">
        <path d="M347 151 C397 128 510 130 574 151 L639 173 L639 306 L574 328 C510 350 397 352 347 329Z" />
        <path d="M347 151 C397 174 510 174 574 151 M347 329 C397 306 510 306 574 329" />
        <path d="M390 174v132 M431 165v150 M472 160v160 M513 163v154 M554 170v140" />
        <circle cx="491" cy="240" r="26" />
        <path className="cs-figure__trace--fine" d="M479 240h24 M491 228v24 M479 228l24 24 M503 228l-24 24" />
      </g>
      <g className="cs-figure__label">
        <text x="140" y="206">capture</text>
        <text x="491" y="390">go compositor</text>
        <text x="1002" y="99">preview</text>
        <text x="1002" y="219">png / jpeg</text>
        <text x="1002" y="339">export</text>
      </g>
      <g className="cs-figure__mark">
        <circle cx="78" cy="241" r="7" />
        <circle cx="675" cy="240" r="7" />
        <circle cx="1102" cy="120" r="7" />
        <circle cx="1102" cy="240" r="7" />
        <circle cx="1102" cy="360" r="7" />
      </g>
    </>
  );
}

function RaindFigure() {
  return (
    <>
      <path className="cs-figure__weather-line" d="M84 350 C264 333 377 384 573 349 S910 323 1112 351" />
      <g className="cs-figure__weather cs-figure__weather--rain">
        <path d="M143 97l-18 47 M180 73l-18 47 M217 97l-18 47 M254 73l-18 47 M291 97l-18 47 M328 73l-18 47" />
        <path className="cs-figure__weather-fine" d="M161 166l-11 28 M235 166l-11 28 M309 166l-11 28" />
      </g>
      <g className="cs-figure__weather cs-figure__weather--thunder">
        <path d="M459 66l-74 128h59l-31 125 122-170h-68l38-83Z" />
        <path className="cs-figure__weather-fine" d="M526 81l40-28 M536 101l61-43 M394 257l-42 34" />
      </g>
      <g className="cs-figure__weather cs-figure__weather--snow">
        <path d="M773 70v218 M679 124l188 109 M679 233l188-109" />
        <path d="M758 86l15 15 15-15 M758 272l15-15 15 15 M688 139l21 2 2-21 M854 218l-21-2-2 21 M688 218l21-2 2 21 M854 139l-21 2-2-21" />
        <path className="cs-figure__weather-fine" d="M734 104l39 37 39-37 M734 253l39-37 39 37" />
      </g>
      <g className="cs-figure__weather cs-figure__weather--meteor">
        <path d="M1000 84L850 218 M1014 121L892 228 M1046 142L935 241" />
        <path className="cs-figure__weather-fine" d="M1044 84l-44 38 M1054 111l-29 27 M979 65l-26 26" />
        <path className="cs-figure__meteor" d="M835 232c11-12 29-17 42-8s9 26-5 33-32 5-37-7c-3-6-2-12 0-18Z" />
      </g>
      <g className="cs-figure__label">
        <text x="218" y="429">rain</text>
        <text x="468" y="429">thunder</text>
        <text x="750" y="429">snow</text>
        <text x="1020" y="429">meteor shower</text>
      </g>
    </>
  );
}

function RakkaFigure() {
  return (
    <>
      <g className="cs-figure__sheet cs-figure__sheet--front">
        <path d="M82 120 L474 64 Q528 57 574 101 L596 121 Q551 106 515 105 Q493 104 470 113 L82 172Z" />
        <path className="cs-figure__sheet-detail" d="M101 142 L473 89 Q520 83 557 112 M102 158 L469 107 Q506 103 529 111" />
      </g>
      <g className="cs-figure__sheet cs-figure__sheet--back">
        <path d="M1118 120 L726 64 Q672 57 626 101 L604 121 Q649 106 685 105 Q707 104 730 113 L1118 172Z" />
        <path className="cs-figure__sheet-detail" d="M1099 142 L727 89 Q680 83 643 112 M1098 158 L731 107 Q694 103 671 111" />
      </g>
      <path className="cs-figure__fold" d="M590 119 C598 128 602 128 610 119 M600 126v86" />
      <circle className="cs-figure__ember" cx="600" cy="225" r="12" />
      <g className="cs-figure__label">
        <text x="312" y="225">developer side</text>
        <text x="889" y="225">art side</text>
      </g>
      <g className="cs-figure__trace cs-figure__trace--fine">
        <path d="M540 228 Q567 248 590 236 M610 236 Q635 248 660 228" />
        <path d="M555 255 C580 273 620 273 645 255 M534 282 C573 306 627 306 666 282" />
      </g>
    </>
  );
}

export function CaseStudyFigure({ slug }: { slug: ProjectSlug }) {
  return (
    <figure className={`cs-figure cs-figure--${slug}`}>
      <svg viewBox="0 0 1200 460" aria-hidden="true" focusable="false">
        {slug === 'glean' && <GleanFigure />}
        {slug === 'capiro' && <CapiroFigure />}
        {slug === 'raind' && <RaindFigure />}
        {slug === 'rakka' && <RakkaFigure />}
      </svg>
      <figcaption>{captions[slug]}</figcaption>
    </figure>
  );
}
