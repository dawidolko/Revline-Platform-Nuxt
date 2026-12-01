/*
 * Nuxt configuration for Revline.
 *
 * The site is generated statically (`nuxt generate`) for GitHub Pages: every
 * page is prerendered, the JSON snapshots in data/ are served as they are under
 * /data/ for the parts that filter in the browser, and the CNAME file is copied
 * into the output so the custom domain survives each deploy. Polish lives at
 * the root and English under /en/, with translated paths for each page.
 */

import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { MAKES } from './shared/taxonomy';
import { A11Y_ACCENT, SITE_URL } from './src/config/site';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  srcDir: 'src/',
  modules: ['@nuxtjs/i18n', '@unocss/nuxt', '@nuxt/eslint'],
  devtools: { enabled: false },
  css: ['~/assets/css/fonts.css', '~/assets/css/main.css'],
  experimental: {
    defaults: { nuxtLink: { trailingSlash: 'append' } },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'pl' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#16191d' },
        { name: 'color-scheme', content: 'light dark' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        {
          rel: 'preload',
          href: '/fonts/barlow-condensed-800-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: '',
        },
      ],
      script: [
        {
          key: 'theme-init',
          innerHTML:
            "(function(){try{var t=localStorage.getItem('revline.theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','light')}})()",
        },
        { key: 'a11y-panel', src: '/a11y/a11y-panel.js', defer: true, 'data-accent': A11Y_ACCENT },
      ],
    },
  },
  i18n: {
    baseUrl: SITE_URL,
    restructureDir: '.',
    langDir: 'lang',
    defaultLocale: 'pl',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    locales: [
      { code: 'pl', language: 'pl-PL', name: 'Polski', file: 'pl.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
    ],
    customRoutes: 'config',
    pages: {
      news: { pl: '/wiadomosci', en: '/news' },
      recalls: { pl: '/wycofania', en: '/recalls' },
      garage: { pl: '/garaz', en: '/garage' },
      calendar: { pl: '/kalendarz', en: '/calendar' },
      'makes/index': { pl: '/marki', en: '/makes' },
      'makes/[make]': { pl: '/marki/[make]', en: '/makes/[make]' },
      sources: { pl: '/zrodla', en: '/sources' },
      support: { pl: '/wsparcie', en: '/support' },
      accessibility: { pl: '/dostepnosc', en: '/accessibility' },
    },
  },
  nitro: {
    preset: 'static',
    publicAssets: [{ dir: join(root, 'data'), baseURL: '/data', maxAge: 600 }],
    prerender: {
      crawlLinks: true,
      failOnError: true,
      routes: [
        '/',
        '/en/',
        '/sitemap.xml',
        '/404.html',
        ...MAKES.flatMap((make) => [`/marki/${make.slug}/`, `/en/makes/${make.slug}/`]),
      ],
    },
  },
  hooks: {
    'nitro:build:public-assets'(nitro) {
      copyFileSync(join(root, 'CNAME'), join(nitro.options.output.publicDir, 'CNAME'));
    },
  },
  typescript: { strict: true },
});
