import type { ProjectSlug } from '../data/projects';

interface Plate {
  src: string;
  width: number;
  height: number;
  label: string;
  alt: string;
}

const RAIND_PLATES: Plate[] = [
  { src: '/work/captures/raind-rain.webp', width: 640, height: 361, label: 'rain', alt: 'raind preview frame: rain' },
  { src: '/work/captures/raind-thunder.webp', width: 640, height: 361, label: 'thunder', alt: 'raind preview frame: rain falling under a lightning bolt' },
  { src: '/work/captures/raind-snow.webp', width: 640, height: 361, label: 'snow', alt: 'raind preview frame: snow' },
  { src: '/work/captures/raind-meteor.webp', width: 640, height: 361, label: 'meteor shower', alt: 'raind preview frame: meteor shower' },
];

const SITE_PLATES: Plate[] = [
  {
    src: '/work/captures/site-cover.webp',
    width: 960,
    height: 600,
    label: 'cover',
    alt: 'the paper cover: the stacked headline self-taught developer who draws beside the pinned charcoal drawing',
  },
  {
    src: '/work/captures/site-closing.webp',
    width: 960,
    height: 600,
    label: 'the two hands',
    alt: 'a drawn hand and an ascii hand reaching toward a red ember on the dark closing section',
  },
  {
    src: '/work/captures/site-studio.webp',
    width: 960,
    height: 600,
    label: 'studio',
    alt: 'the dark studio with the dove drawing laid on the table as a sheet, its title beside it',
  },
];

const GLEAN_PLATE: Plate = {
  src: '/work/captures/glean-site.webp',
  width: 1200,
  height: 750,
  label: 'glean site',
  alt: 'the glean site cover: every note you keep is a star in your sky, set over a field of stars',
};

function PlateImage({ plate, eager = false }: { plate: Plate; eager?: boolean }) {
  return (
    <div className="cs-plate">
      <img
        className="cs-plate__img"
        src={plate.src}
        width={plate.width}
        height={plate.height}
        alt={plate.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <span className="cs-plate__label">{plate.label}</span>
    </div>
  );
}

export function CaseStudyFigure({ slug }: { slug: ProjectSlug }) {
  if (slug === 'capiro') {
    return (
      <figure className="cs-figure cs-figure--note">
        <blockquote className="cs-epigraph">
          <p>
            compositing happens in go. the live preview and the exported image share one pipeline, so preview and
            exported png/jpeg match.
          </p>
        </blockquote>
        <figcaption>no capture plate yet. capiro is early work in progress.</figcaption>
      </figure>
    );
  }

  if (slug === 'glean') {
    return (
      <figure className="cs-figure">
        <div className="cs-plates cs-plates--one">
          <PlateImage plate={GLEAN_PLATE} eager />
        </div>
        <figcaption>the live glean site at desktop width, captured for this page.</figcaption>
      </figure>
    );
  }

  if (slug === 'raind') {
    return (
      <figure className="cs-figure">
        <div className="cs-plates cs-plates--four">
          {RAIND_PLATES.map((plate) => (
            <PlateImage key={plate.src} plate={plate} />
          ))}
        </div>
        <figcaption>frames from the four mode preview loops in the raind repository.</figcaption>
      </figure>
    );
  }

  return (
    <figure className="cs-figure">
      <div className="cs-plates cs-plates--three">
        {SITE_PLATES.map((plate) => (
          <PlateImage key={plate.src} plate={plate} />
        ))}
      </div>
      <figcaption>this site as it stands: the paper cover, the two hands, and the charcoal studio.</figcaption>
    </figure>
  );
}
