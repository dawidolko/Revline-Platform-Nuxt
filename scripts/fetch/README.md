# scripts/fetch

One job per data source. Each job writes only into `data/`, sends the `Revline/1.0` User-Agent and stays well inside the source's limits.

| Job              | Command              | Source                                    | Key  |
| ---------------- | -------------------- | ----------------------------------------- | ---- |
| `news.ts`        | `npm run fetch:news` | Publisher RSS feeds (`shared/sources.ts`) | none |
| `safety-gate.ts` | `npm run fetch:eu`   | EU Safety Gate weekly report XML          | none |
| `nhtsa.ts`       | `npm run fetch:us`   | NHTSA `FLAT_RCL_POST_2010.zip`            | none |

They run on Node 24, which executes TypeScript directly. `.github/workflows/data.yml` runs them every hour and commits the snapshots when they change.
