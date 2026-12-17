import { defineConfig } from 'astro/config';

export default defineConfig({
  base: '/cv',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  outDir: './dist',
});
