# Architecture

An hourly job reads the feeds and the recall sources, removes duplicates, tags each item with makes and topics and writes the result into `data/`. The site is generated statically and rebuilt when the data changes.

## Stack

- **Framework:** Nuxt 4 (static generation), Vue 3, TypeScript
- **Styling:** UnoCSS
- **Data jobs:** Node 24 scripts with a feed parser, scheduled GitHub Actions
- **Hosting:** GitHub Pages

## Installable app

`public/manifest.webmanifest` (Polish, starts at `/`) and `public/manifest-en.webmanifest` (English, starts at `/en/`) share one id and scope; `src/app.vue` links the one of the page language. `public/sw.js` fetches pages, payloads and `/data/` snapshots network-first with a cached copy for offline use, serves only the hashed `/_nuxt/` files cache-first (not `/_nuxt/builds/`) and never touches other origins such as the NHTSA API. `.tools/scripts/stamp-sw.mjs` writes the commit into its cache name after the build, so each deploy drops the old cache. `public/pwa.js` registers it, offers a reload when a new deploy is waiting, and drives the footer's install button (hidden when installed or unsupported, a Share hint on iOS).
