# Data sources

Checked on 2026-11-30. Each source is checked again before v1.0.0: the endpoint, the rate limits, the terms and the attribution text.

| Source              | What it gives                                        | Access         | Terms                                                    |
| ------------------- | ---------------------------------------------------- | -------------- | -------------------------------------------------------- |
| Publisher RSS feeds | Headlines, leads, links, dates                       | Public feeds   | Headline and link only, each publisher's terms respected |
| EU Safety Gate      | Dangerous product alerts, filtered to motor vehicles | Public         | European Commission reuse policy                         |
| NHTSA Recalls API   | US vehicle recalls by make, model and year           | Public, no key | US government work, public domain                        |

Refresh: hourly.

## Rules

- A source that needs a key is called only by a job, never by the browser.
- Each job stays well inside the source's free limits and caches what it can.
- Each screen shows the source's attribution and the time of the last update.
