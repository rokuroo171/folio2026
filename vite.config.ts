import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

function projectPlates(): Plugin {
  const id = 'virtual:project-plates';
  const resolvedId = `\0${id}`;
  let directory = '';

  return {
    name: 'project-plates',
    configResolved(config) {
      directory = resolve(config.publicDir, 'work');
    },
    resolveId(source) {
      if (source === id) return resolvedId;
    },
    load(source) {
      if (source !== resolvedId) return;
      const files = existsSync(directory)
        ? readdirSync(directory, { withFileTypes: true })
          .filter((entry) => entry.isFile() && entry.name.endsWith('.webp'))
          .map((entry) => entry.name)
          .sort()
        : [];
      return `export const projectPlates = ${JSON.stringify(files)};`;
    },
    configureServer(server) {
      const update = (file: string) => {
        if (dirname(resolve(file)) !== directory || !file.endsWith('.webp')) return;
        const module = server.moduleGraph.getModuleById(resolvedId);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', update).on('unlink', update);
    },
  };
}

function static404(): Plugin {
  return {
    name: 'static-404',
    apply: 'build',
    closeBundle() {
      const dist = resolve(process.cwd(), 'dist');
      const index = resolve(dist, 'index.html');
      if (!existsSync(index)) return;
      const html = readFileSync(index, 'utf8');
      const withNoindex = html.replace(
        '<meta name="viewport"',
        '<meta name="robots" content="noindex" />\n    <meta name="viewport"'
      );
      writeFileSync(resolve(dist, '404.html'), withNoindex);
    },
  };
}

function cvStaticRoute(): Plugin {
  return {
    name: 'cv-static-route',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET') return next();
        const pathname = (req.url ?? '/').split('?')[0];
        if (pathname !== '/cv' && pathname !== '/cv/') return next();
        const file = resolve(root, 'public/cv/index.html');
        if (!existsSync(file)) return next();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html');
        res.end(readFileSync(file, 'utf8'));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), projectPlates(), static404(), cvStaticRoute()],
  server: {
    watch: {
      ignored: ['**/.local/**', '**/tools/**', '**/shots/**', '**/.superpowers/**', '**/cv/**', '**/tasks/**', '**/docs/**', '**/dist/**'],
      usePolling: true,
      interval: 300,
    },
  },
});

