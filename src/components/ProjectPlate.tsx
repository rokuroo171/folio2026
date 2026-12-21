import { projectPlates } from 'virtual:project-plates';

export type ProjectPlateProps = {
  slug: string;
  index: number;
  alt: string;
};

const files = new Set(projectPlates);

function plateSource(slug: string): string | undefined {
  const capture = `${slug}.webp`;
  return files.has(capture) ? `/work/${capture}` : files.has('app-placeholder.webp') ? '/work/app-placeholder.webp' : undefined;
}

export function hasProjectPlate(slug: string): boolean {
  return Boolean(plateSource(slug));
}

export function ProjectPlate({ slug, index, alt }: ProjectPlateProps) {
  const source = plateSource(slug);
  if (!source) return null;

  const isPlaceholder = source === '/work/app-placeholder.webp';
  return (
    <figure className="plate" data-variant={index % 4}>
      <img
        className="plate__img"
        src={source}
        alt={isPlaceholder ? '' : alt}
        loading="lazy"
        decoding="async"
        sizes="(max-width: 760px) 84vw, 56vw"
      />
    </figure>
  );
}
