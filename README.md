# Revline

> 🏁 **Motoring news and recalls for the cars you care about**

Revline gathers motoring headlines from many publishers into one feed and lets you keep only the makes you care about. Next to the news it watches official safety recalls in Europe and the United States, so the owner of a 2019 Skoda Octavia sees the recall that concerns that car instead of scrolling past it. Revline shows the headline, a short lead and the link: the article is always read at its publisher.

![Status](https://img.shields.io/badge/status-planning-orange) ![Version](https://img.shields.io/badge/version-0.1.0-blue) ![Nuxt 4](https://img.shields.io/badge/Nuxt_4-2f3b52) ![UnoCSS](https://img.shields.io/badge/UnoCSS-2f3b52) ![License](https://img.shields.io/badge/License-MIT-green)

**Status:** planning. This release (v0.1.0) holds the plan, the structure and the data sources; the application is built in the next releases. Planned address: [revline.dawidolko.pl](https://revline.dawidolko.pl).

---

## 🎯 Planned Features

- **One feed, your makes**: headlines from many motoring publishers, filtered by make, topic (launches, tests, EV, motorsport) and language
- **Recalls for your car**: EU Safety Gate and NHTSA recalls matched to make, model and year, with the risk and the remedy
- **Garage**: save your cars in the browser (no account) and get a badge when a new recall matches one of them
- **Launch calendar**: upcoming premieres and market launches pulled from the feeds
- **Fair to publishers**: only the headline, a short lead and a link; no full-text copies

## 🌍 Poland First, Then Everywhere

The feed mixes Polish and international publishers and can be switched by language. Recalls cover the EU single market and the United States, so the garage works for drivers in any EU country.

## 📡 Data Sources

| Source              | What it gives                                        | Access         | Terms                                                    |
| ------------------- | ---------------------------------------------------- | -------------- | -------------------------------------------------------- |
| Publisher RSS feeds | Headlines, leads, links, dates                       | Public feeds   | Headline and link only, each publisher's terms respected |
| EU Safety Gate      | Dangerous product alerts, filtered to motor vehicles | Public         | European Commission reuse policy                         |
| NHTSA Recalls API   | US vehicle recalls by make, model and year           | Public, no key | US government work, public domain                        |

Data refresh: **hourly**. Every screen names its source and the time of the last update. The terms of each source are checked again before launch.

## 🏗️ Architecture

An hourly job reads the feeds and the recall sources, removes duplicates, tags each item with makes and topics and writes the result into `data/`. The site is generated statically and rebuilt when the data changes.

## 🛠️ Technology Stack

| Area      | Choice                                                       |
| --------- | ------------------------------------------------------------ |
| Framework | Nuxt 4 (static generation), Vue 3, TypeScript                |
| Styling   | UnoCSS                                                       |
| Data jobs | Node 24 scripts with a feed parser, scheduled GitHub Actions |
| Hosting   | GitHub Pages                                                 |

## 🎨 Design

A motoring magazine: large photos, editorial typography, a ticker of fresh headlines and red recall tags that stand out from the news.

## 📁 Project Structure

```
Revline-Platform-Nuxt/
├── .docs/                 Architecture, data sources and roadmap notes
├── .github/FUNDING.yml    GitHub Sponsors button
├── data/                  Snapshots written by the fetch jobs (JSON), committed
├── docs/readme/           Banner and screenshots for this README
├── lang/                  pl.json and en.json, every visible string
├── public/                Static files served as they are
├── scripts/fetch/         One job per data source, run on a schedule
├── src/                   The application
├── .env.example           Names of the keys the jobs need (values never in git)
├── AGENTS.md              Rules for coding agents working in this repository
├── CHANGELOG.md
├── CNAME                  revline.dawidolko.pl
└── LICENSE
```

## 🗺️ Roadmap

- [x] **v0.1.0**: plan, data sources, structure
- [ ] **v0.2.0**: data jobs and the first snapshots in `data/`
- [ ] **v0.3.0**: the main screens in Polish and English
- [ ] **v0.4.0**: accessibility pass, tests, SEO
- [ ] **v1.0.0**: public launch at [revline.dawidolko.pl](https://revline.dawidolko.pl)

## 🔗 Related Projects

- **[Fleetscope](https://fleetscope.dawidolko.pl)**: what the roads really drive
- **[Voltfare](https://voltfare.dawidolko.pl)**: EV charging prices

## 💖 Support

Revline will be free, without ads and without tracking. If you want to help keep it running, you can support the work through [GitHub Sponsors](https://github.com/sponsors/dawidolko).

## 📄 License

MIT, see [LICENSE](LICENSE). The data belongs to its sources and is used under their terms listed above.

## 👨‍💻 Author

**Dawid Olko**: [dawidolko.pl](https://dawidolko.pl) · [GitHub](https://github.com/dawidolko)
