# Architecture

An hourly job reads the feeds and the recall sources, removes duplicates, tags each item with makes and topics and writes the result into `data/`. The site is generated statically and rebuilt when the data changes.

## Stack

- **Framework:** Nuxt 4 (static generation), Vue 3, TypeScript
- **Styling:** UnoCSS
- **Data jobs:** Node 24 scripts with a feed parser, scheduled GitHub Actions
- **Hosting:** GitHub Pages

## Installable app

`public/manifest.webmanifest` (Polish, starts at `/`) and `public/manifest-en.webmanifest` (English, starts at `/en/`) share one id and scope; `src/app.vue` links the one of the page language. `public/sw.js` fetches pages, payloads and `/data/` snapshots network-first with a cached copy for offline use, serves only the hashed `/_nuxt/` files cache-first (not `/_nuxt/builds/`) and never touches other origins such as the NHTSA API. `.tools/scripts/stamp-sw.mjs` writes the commit into its cache name after the build, so each deploy drops the old cache. `public/pwa.js` registers it, offers a reload when a new deploy is waiting, and drives the footer's install button (hidden when installed or unsupported, a Share hint on iOS). The start pages, `/pwa.js` and the two `/support/` files are cached at install, so the first offline visit already has them. The update notice sits between the floating buttons on the left and the right edge, so it never covers them.

## Support placements

GitHub Sponsors and Buy Coffee appear in four places, and none of them opens by itself: the footer block and the front and support pages (`src/components/SupportLinks.vue`), the masthead pill (`src/components/NavSupport.vue`: a panel that opens on hover, focus, click or tap, icon-only from 1000 to 1199 px, and a section at the end of the drawer below 1000 px) and the shared floating button in `public/support/`, a byte-identical copy of the master in the dawidolko profile repository, left out of Prettier and ESLint like `public/a11y/`. Below 1360 px the footer ends with 8rem of room, so the floating support and accessibility buttons never cover its last row.
