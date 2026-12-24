<p align="center">
  <a href="https://revline.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="Revline: motoring news from many publishers in one feed, with EU and NHTSA safety recalls for your car" width="100%"></a>
</p>

# Revline

> **Motoring news and recalls for the cars you care about**

Revline gathers motoring headlines from many publishers into one feed and lets you keep only the makes you care about. Next to the news it shows official safety recalls from the EU Safety Gate and NHTSA, matched to the cars in your browser-only garage. It shows the headline, a short lead and the link: the article is always read at its publisher.

[![Deploy](https://github.com/dawidolko/Revline-Platform-Nuxt/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/Revline-Platform-Nuxt/actions/workflows/deploy.yml)
![Nuxt 4](https://img.shields.io/badge/Nuxt_4-00DC82?logo=nuxtdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![WCAG](https://img.shields.io/badge/WCAG%202.2-AA-16A34A)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://revline.dawidolko.pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Features

- **One feed, your makes**: headlines from Polish and international publishers, filtered by make, topic and language
- **Recalls**: EU Safety Gate and NHTSA recalls with the hazard and the remedy, in Polish and English
- **Garage**: save cars in the browser (no account); EU matches are marked "possible", US matches by model and year
- **Launch calendar**: premieres and market launches found in the feeds
- **Makes**: a page per make with its news and recalls
- **Honest data**: every screen names its sources and the update time; stale data is labelled
- **Live hero**: road photography with live figures (headlines, recalls, sources read, the most recalled make) and a recall ticker
- **Inner pages**: photo banners, an "On this page" sidebar with scroll-spy, pagination in the address, makes with their logos
- **Garage with reminders**: recalls, next service dates and news for your makes, all kept in the browser
- **Bilingual and accessible**: Polish at `/`, English at `/en/`, the same English paths in both (`/garage/`, `/en/garage/`), WCAG 2.2 AA in both themes, no tracking

## Screenshots

| Home, light                                                         | Home, dark                                                        |
| ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![Revline home page, light theme](docs/screenshots/home-light.webp) | ![Revline home page, dark theme](docs/screenshots/home-dark.webp) |

| Garage, light                                        | Garage, dark                                       |
| ---------------------------------------------------- | -------------------------------------------------- |
| ![Garage, light](docs/screenshots/garage-light.webp) | ![Garage, dark](docs/screenshots/garage-dark.webp) |

| Recalls                                              | News                                          |
| ---------------------------------------------------- | --------------------------------------------- |
| ![Recalls list](docs/screenshots/recalls-light.webp) | ![News list](docs/screenshots/news-dark.webp) |

| A make                                        | All makes                                   |
| --------------------------------------------- | ------------------------------------------- |
| ![BMW page](docs/screenshots/make-light.webp) | ![Makes](docs/screenshots/makes-light.webp) |

| Mobile home, light                                     | Mobile home, dark                                | Mobile garage                                             |
| ------------------------------------------------------ | ------------------------------------------------ | --------------------------------------------------------- |
| ![Home on a phone](docs/screenshots/mobile-light.webp) | ![Home, dark](docs/screenshots/mobile-dark.webp) | ![Garage on a phone](docs/screenshots/garage-mobile.webp) |

## Design

The pit garage: Saira, cut wide, for headings, number plates and figures (odometer drums under a tachometer scale with a red line) and Archivo for text, on asphalt and concrete with photography of the road at night. Signal yellow (road marking) carries the fresh-news ticker and focus; recall red is used only for recalls; makes appear as EU number plates with their logos. Inner pages list their sections in a sticky asphalt lane, the current one marked with a signal-yellow road line. Light and dark themes, responsive from 320 px, motion only as short fades and slides that stop when the reader prefers reduced motion.

Images are CC0 and listed with their authors in `public/credits.json` and on the Sources page. Brand names and logos belong to their owners and are used only to identify the make; Revline is not affiliated with any of them.

## Data Sources

| Source              | What it gives                                        | Access         | Refresh     |
| ------------------- | ---------------------------------------------------- | -------------- | ----------- |
| Publisher RSS feeds | Headlines, short leads, links, dates                 | Public feeds   | Hourly      |
| EU Safety Gate      | Dangerous product alerts, filtered to motor vehicles | Public         | Twice a day |
| NHTSA Recalls       | US vehicle recalls by make, model and year           | Public, no key | Twice a day |

A scheduled GitHub Actions workflow runs the jobs in `scripts/fetch/`, validates the snapshots, commits changed files in `data/` and redeploys. No source needs a key. Terms of each source: [.docs/data-sources.md](.docs/data-sources.md).

## Technology Stack

| Area      | Choice                                                        |
| --------- | ------------------------------------------------------------- |
| Framework | Nuxt 4 (static generation), Vue 3, TypeScript, `@nuxtjs/i18n` |
| Styling   | UnoCSS and hand-written CSS tokens                            |
| Data jobs | Node 24 scripts, `fast-xml-parser`, scheduled GitHub Actions  |
| Tests     | `node:test`, Playwright and axe-core                          |
| Hosting   | GitHub Pages, custom domain, HTTPS                            |

## Getting Started

```bash
nvm use 24
npm ci
npm run fetch:all   # refresh the snapshots in data/
npm run dev         # http://localhost:3000
npm run verify      # secrets, types, lint, format, tests, build
```

Browser tests run against a built site: `npm run build`, serve `.output/public`, then `TEST_BASE_URL=http://localhost:3000 npm run test:e2e`.

## Accessibility

WCAG 2.2 AA is the target and is checked with axe on every main page, in both languages and both themes, plus keyboard checks of the menu and a layout test at six widths. The accessibility panel is a convenience and does not make the site compliant. Statement: [revline.dawidolko.pl/accessibility/](https://revline.dawidolko.pl/accessibility/).

## Security

A Content-Security-Policy and Referrer-Policy meta tag are added to every page after the build, with inline scripts allowed by hash and no `unsafe-eval`. Links that come from data pass one `safeHref()` guard (https only, EU recalls only on `ec.europa.eu`). `npm run check:secrets` scans tracked files.

## Project Structure

```
Revline-Platform-Nuxt/
├── .docs/            Architecture, data sources, roadmap, TODO
├── .github/          Workflows (deploy, refresh-data), FUNDING.yml
├── .tools/scripts/   check-secrets, add-redirects, add-csp, optimize-images, build-logos, screenshots
├── data/             JSON snapshots written by the fetch jobs
├── lang/             pl.json and en.json
├── public/           Icons, manifest, robots.txt, llms.txt, fonts, img (photos), logos (sprite), credits.json, a11y panel
├── scripts/fetch/    One job per data source
├── server/           Prerendered JSON endpoints and the sitemap
├── shared/           Types, taxonomy, matching and the link guard
├── src/              Pages, components, composables
└── tests/            Unit tests and browser specs
```

## Deployment

Pushes to `main` run the quality gates and publish to GitHub Pages; `refresh-data.yml` refreshes the data every hour and redeploys when a snapshot changed.

## Support

Revline is free and has no ads. You can support it through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). The data belongs to its sources.

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
