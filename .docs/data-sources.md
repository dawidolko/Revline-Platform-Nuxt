# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source              | What it gives                                        | Access         | Terms                                                    |
| ------------------- | ---------------------------------------------------- | -------------- | -------------------------------------------------------- |
| Publisher RSS feeds | Headlines, leads, links, dates                       | Public feeds   | Headline and link only, each publisher's terms respected |
| EU Safety Gate      | Dangerous product alerts, filtered to motor vehicles | Public         | European Commission reuse policy                         |
| NHTSA Recalls API   | US vehicle recalls by make, model and year           | Public, no key | US government work, public domain                        |

Refresh: hourly.

## Publisher feeds

Terms and robots.txt read on 2026-12-01 and 2026-12-02. "Lead" means a short quotation of at most 200 characters from the feed description; everywhere else Revline shows the headline, the date, the publisher and the link.

The launch calendar reads a premiere date from the headline or the description (`scripts/lib/launch-date.ts`). A sentence counts only when it looks ahead; past events, guesses, motorsport and months more than eight months away without a year are left out, because a missing date is better than a wrong one.

| Publisher                                                                       | Language | Feed                                | Shown           | Terms                                                             |
| ------------------------------------------------------------------------------- | -------- | ----------------------------------- | --------------- | ----------------------------------------------------------------- |
| Auto Świat                                                                      | pl       | https://www.auto-swiat.pl/.feed     | headline        | https://premium.onet.pl/regulamin                                 |
| Interia Motoryzacja                                                             | pl       | https://motoryzacja.interia.pl/feed | headline        | https://prywatnosc.interia.pl/regulamin                           |
| WP Moto                                                                         | pl       | https://moto.wp.pl/rss.xml          | headline        | https://holding.wp.pl/zasady                                      |
| elektrowoz.pl                                                                   | pl       | https://elektrowoz.pl/feed/         | headline, lead  | https://elektrowoz.pl/                                            |
| Autokult                                                                        | pl       | https://www.autokult.pl/rss.xml     | headline        | https://holding.wp.pl/zasady                                      |
| Onet Moto                                                                       | pl       | https://moto.onet.pl/.feed          | headline        | https://premium.onet.pl/regulamin                                 |
| Spider's Web Autoblog                                                           | pl       | https://autoblog.spidersweb.pl/feed | headline        | https://cdn-sw.spidersweb.pl/2024/11/regulamin.pdf                |
| Elektromobilni.pl                                                               | pl       | https://elektromobilni.pl/feed/     | headline        | https://elektromobilni.pl/regulamin/                              |
| Motocaina                                                                       | pl       | https://www.motocaina.pl/feed       | headline        | https://www.motocaina.pl/regulamin                                |
| Francuskie.pl                                                                   | pl       | https://francuskie.pl/feed          | headline        | https://francuskie.pl/redakcja/polityka-redakcyjna-francuskie-pl/ |
| Carscoops, Jalopnik, CleanTechnica, Electrek, Motor1, InsideEVs, Motorsport.com | en       | see `shared/sources.ts`             | as listed there | as listed there                                                   |

Checked and left out on 2026-12-02: pl.motor1.com (the feed carries the English edition), motofakty.pl and pl.motorsport.com (403 for feed readers), and moto.pl, samar.pl, autocentrum.pl, dziennik.pl, wprost.pl and gazeta.pl (no working RSS feed).

## Language

The EU Safety Gate weekly report is downloaded in English and in Polish; the Polish text is shown on the Polish version. NHTSA publishes in English only: the text is shown as published, marked EN with `lang="en"`, under Polish labels. Enumerated values (risk level, notifying country, NHTSA component) come from the `terms` dictionary in `lang/pl.json` and `lang/en.json`; country names come from `Intl.DisplayNames`. Nothing is machine translated.

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
