# Architecture

An hourly job reads the feeds and the recall sources, removes duplicates, tags each item with makes and topics and writes the result into `data/`. The site is generated statically and rebuilt when the data changes.

## Stack

- **Framework:** Nuxt 4 (static generation), Vue 3, TypeScript
- **Styling:** UnoCSS
- **Data jobs:** Node 24 scripts with a feed parser, scheduled GitHub Actions
- **Hosting:** GitHub Pages
