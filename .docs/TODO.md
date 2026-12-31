# Revline: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README, [architecture](architecture.md), [data sources](data-sources.md) and [roadmap](roadmap.md) first. Tick a task only after its check passes.

## State (2026-12-31)

Version 1.3.3, live at https://revline.dawidolko.pl. Publisher feeds, EU Safety Gate and NHTSA; the data job runs hourly and redeploys. The scheduled run of 2026-12-31 10:51 UTC saved new data and failed in the deploy, see "Open".

Progress: 67% (10 of 15 tasks of this list are done, each counts as one).

## Who can take what

| Who                              | Open tasks | Start with                                                  |
| -------------------------------- | ---------- | ----------------------------------------------------------- |
| An agent alone                   | 2          | Menu test that stops the redeploy.<br>Terms of the sources. |
| An agent, then a person reads it | 2          | Logos.<br>Photos per make.                                  |
| Any person                       | 0          | nothing                                                     |
| The owner                        | 1          | Patronite.                                                  |
| The lawyer                       | 0          | nothing                                                     |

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

- [ ] **Patronite.** The owner gives the profile address, or decides that GitHub Sponsors and Buy Coffee are enough. Then set `PATRONITE_URL` in `src/config/site.ts` and add the `custom:` entry to `.github/FUNDING.yml`, or remove the constant. Who: person (the owner).
- [ ] **Logos.** About twenty makes have no logo in simple-icons (Lexus, Dodge, GMC, ...): add them from Wikimedia Commons when a licence page allows it. Who: agent; review by a person.
- [ ] **Photos per make.** Make pages use a pool of eight generic road photos; replace with make-specific CC0 photos. Who: agent; review by a person.
- [ ] **Menu test that stops the redeploy.** On 2026-12-31 `tests/menu.spec.mjs` waited 30 seconds for the page to scroll back to the top and gave up, so fresh news stayed unpublished until the next run. Find out why the scroll stops and make the check firm. Who: agent.
- [ ] **Terms of the sources.** `.docs/data-sources.md` asks for a new check of endpoints, limits, terms and attribution before v1.0.0, and 1.3.3 is out; the last one is from 2026-11-30. Who: agent.
