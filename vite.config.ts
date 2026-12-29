import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** dist path → source path. Emitted un-hashed: crawlers and home-screen icons need stable URLs. */
const STATIC_FILES: Record<string, string> = {
  'og-image.jpg': './assets/brand/og-image.jpg',
  'og-image.png': './assets/brand/og-image.png',
  'og-whats-playing.png': './assets/brand/og-whats-playing.png',
  'apple-touch-icon.png': './assets/brand/apple-touch-icon.png',
  'favicon.svg': './assets/brand/favicon.svg',
};

const SITE_URL = 'https://itailiors.github.io/reharm-daily/';
/** Every page this repo builds, for sitemap.xml. Keep in step with rollupOptions.input below. */
const PAGES = ['', 'whats-playing/'];

function staticFiles(): Plugin {
  return {
    name: 'reharm-daily-static-files',
    apply: 'build',
    generateBundle() {
      for (const [fileName, src] of Object.entries(STATIC_FILES)) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(fileURLToPath(new URL(src, import.meta.url))) });
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\n' });
      const urls = PAGES.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>\n`).join('');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}</urlset>\n`,
      });
      // GitHub Pages: serve files as-is (no Jekyll processing).
      this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' });
    },
  };
}

export default defineConfig({
  // Relative base works at /reharm-daily/ on GitHub Pages and at / in local preview.
  base: './',
  publicDir: false,
  plugins: [staticFiles()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        'whats-playing': fileURLToPath(new URL('./whats-playing/index.html', import.meta.url)),
      },
    },
    sourcemap: false,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
