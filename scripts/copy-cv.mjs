// Copies the Astro CV build into dist/cv after vite build. cv/ is the only source;
// the dev server reads cv/dist directly (see vite.config.ts).
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const source = path.join(root, 'cv', 'dist');

if (!fs.existsSync(path.join(source, 'index.html'))) {
  console.error('copy-cv: cv/dist/index.html is missing. run `npm --prefix cv run build` first.');
  process.exit(1);
}

if (!fs.existsSync(path.join(root, 'dist', 'index.html'))) {
  console.error('copy-cv: dist/ is missing. run `npm run build`.');
  process.exit(1);
}

const targets = [path.join(root, 'dist', 'cv')];

for (const target of targets) {
  fs.rmSync(target, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(source, target, { recursive: true });
  const bytes = fs.readdirSync(target, { recursive: true })
    .map((entry) => {
      const file = path.join(target, entry);
      return fs.existsSync(file) && fs.statSync(file).isFile() ? fs.statSync(file).size : 0;
    })
    .reduce((sum, size) => sum + size, 0);
  console.log(`copy-cv: ${path.relative(root, target)} (${(bytes / 1024).toFixed(1)} KB)`);
}
