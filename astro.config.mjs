import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const REDIRECT_PATHS = ['/blogs/', '/contact/', '/resume/'];

export default defineConfig({
  site: 'https://sanjaypanda.com',
  redirects: {
    '/blogs': '/blog/',
    '/contact': '/',
    '/resume': '/',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !REDIRECT_PATHS.some((path) => page.endsWith(path)),
    }),
  ],
  markdown: {
    shikiConfig: {
      // Dual themes so code blocks follow the light/dark tokens.
      themes: { light: 'github-light', dark: 'github-dark-default' },
    },
  },
});
