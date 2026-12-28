// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Practice site. Nothing here deploys on its own; see README.md.
export default defineConfig({
  site: 'https://reaganstewart.com',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: {
    // Keep CSS in one file so the static pages stay simple to inspect.
    inlineStylesheets: 'auto',
  },
});
