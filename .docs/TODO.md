# Revline: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-01)

Version 1.0.0 is live at https://revline.dawidolko.pl over HTTPS. The data refresh runs hourly. What is left is listed under "Open".

## Rules

- Code, docs and commit messages in English, Conventional Commits, no `Co-Authored-By` or "generated with" trailers.
- One multi-line header comment at the top of each source file, no comments inside function bodies.
- Every visible string in `lang/pl.json` and `lang/en.json`, same keys.
- Only real data from the sources in [data sources](data-sources.md). A source without its key is skipped cleanly and labelled "not connected yet" in the UI. Never commit or print a key.
- No new paid service, no account creation. Stage files by name, never force push, never skip a hook or weaken a test.
- One agent per repository at a time.

## References

- Structure, quality gates, deploy workflow, README shape: the public repository `dawidolko/ZbudujKompa`.
- Accessibility panel: `public/a11y/` (the same copy as in `dawidolko/CVForge-Platform`). Never claim it makes a site WCAG compliant.

## Done

- [x] Launch calendar dates read only from sentences that look ahead (`scripts/lib/launch-date.ts`), checked on 490 feed items on 2026-12-30.
- [x] Data jobs for publisher feeds, EU Safety Gate and NHTSA, with a real first snapshot; hourly refresh workflow.
- [x] Screens: news, recalls, garage, launch calendar, makes, sources, support, accessibility; Polish and English.
- [x] Quality scripts: `check:secrets`, `typecheck`, `lint`, `format:check`, `test`, `build`, `verify`.
- [x] Tests: unit (matching, link guard, snapshots), browser (axe, overflow at six widths, theme, menu).
- [x] SEO: titles, descriptions, canonical, hreflang, Open Graph image, JSON-LD, robots, sitemap, llms.txt.
- [x] Security: CSP and Referrer-Policy meta with script hashes, `safeHref()` guard, `npm audit` without high findings.
- [x] Deploy workflow with gates, Pages with the workflow source, custom domain, HTTPS enforced.
- [x] README with screenshots and banner; release 1.0.0-rc.1.
- [x] Rich front page with licensed photography, live widgets, make logos, new fonts, inner-page sidebar, pagination and motion; English URL slugs with redirects from the Polish paths; release 1.0.0.

## Open

- [ ] **Patronite.** The owner gives the profile address: set `PATRONITE_URL` in `src/config/site.ts` and add the `custom:` entry to `.github/FUNDING.yml`.
- [ ] **Logos.** About twenty makes have no logo in simple-icons (Lexus, Dodge, GMC, ...): add them from Wikimedia Commons when a licence page allows it.
- [ ] **Photos per make.** Make pages use a pool of eight generic road photos; replace with make-specific CC0 photos.
