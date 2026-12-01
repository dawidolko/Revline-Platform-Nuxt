# data

Snapshots written by the jobs in `scripts/fetch/` (JSON) and committed, so the site builds without calling any source. The site serves them as they are under `/data/`.

| File | Written by | Source |
| ---- | ---------- | ------ |
| `news.json` | `scripts/fetch/news.ts` | Publisher RSS feeds listed in `shared/sources.ts` |
| `recalls-eu.json` | `scripts/fetch/safety-gate.ts` | EU Safety Gate weekly reports, motor vehicles |
| `recalls-us.json` | `scripts/fetch/nhtsa.ts` | NHTSA recall flat file, passenger car makes |

The shapes are defined in `shared/types.ts` and checked by `npm run check:data`.
