# Revline: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-01)

Version 1.0.0-rc.1 is live at https://revline.dawidolko.pl over HTTPS. The data refresh runs hourly. What is left is listed under "Open".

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

- [x] Data jobs for publisher feeds, EU Safety Gate and NHTSA, with a real first snapshot; hourly refresh workflow.
- [x] Screens: news, recalls, garage, launch calendar, makes, sources, support, accessibility; Polish and English.
- [x] Quality scripts: `check:secrets`, `typecheck`, `lint`, `format:check`, `test`, `build`, `verify`.
- [x] Tests: unit (matching, link guard, snapshots), browser (axe, overflow at six widths, theme, menu).
- [x] SEO: titles, descriptions, canonical, hreflang, Open Graph image, JSON-LD, robots, sitemap, llms.txt.
- [x] Security: CSP and Referrer-Policy meta with script hashes, `safeHref()` guard, `npm audit` without high findings.
- [x] Deploy workflow with gates, Pages with the workflow source, custom domain, HTTPS enforced.
- [x] README with screenshots and banner; release 1.0.0-rc.1.

## Open

- [ ] **Patronite.** The owner gives the profile address: set `PATRONITE_URL` in `src/config/site.ts` and add the `custom:` entry to `.github/FUNDING.yml`.
- [ ] **Performance.** Mobile Lighthouse is 94 (target 95): cut unused JavaScript and the font swap shift.
- [ ] **Launch calendar quality.** Dates come from headlines; review false positives.
- [ ] **Tag the final 1.0.0** after a week of live data.
