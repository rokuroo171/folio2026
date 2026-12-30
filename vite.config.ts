import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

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

// Dev only: serves the built CV straight from cv/dist, so no copy lives in public/.
function cvStaticRoute(): Plugin {
  return {
    name: 'cv-static-route',
    apply: 'serve',
    configureServer(server) {
      const dist = resolve(server.config.root, 'cv/dist');
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? '/').split('?')[0];
        if (req.method !== 'GET' || !/^\/cv(\/|$)/.test(pathname)) return next();
        const file = resolve(dist, pathname.slice(4) || 'index.html');
        if (!file.startsWith(dist) || !existsSync(file) || !statSync(file).isFile()) return next();
        res.statusCode = 200;
        res.setHeader('Content-Type', file.endsWith('.html') ? 'text/html' : file.endsWith('.woff2') ? 'font/woff2' : file.endsWith('.css') ? 'text/css' : 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), static404(), cvStaticRoute()],
  server: {
    watch: {
      ignored: ['**/.local/**', '**/tools/**', '**/shots/**', '**/.superpowers/**', '**/cv/**', '**/tasks/**', '**/docs/**', '**/dist/**'],
      usePolling: true,
      interval: 300,
    },
  },
});

