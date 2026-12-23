import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE ?? 'https://andyccr.github.io',
  base: process.env.BASE_PATH ?? '/NOEMA',
  trailingSlash: 'always',
  i18n: { defaultLocale: 'zh', locales: ['zh', 'en'], routing: { prefixDefaultLocale: false } },
  integrations: [preact(), sitemap({ filter: (page) => !page.includes('/result/') })],
});
