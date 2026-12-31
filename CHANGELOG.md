# Changelog

## Unreleased

- Support has two choices, GitHub Sponsors and Buy Coffee. The empty place kept for a Patronite link is gone, together with its texts.
- The two support buttons on the support page can be read in the light theme: they were black on the black card.
- A data refresh publishes the snapshots it has just saved. Until now the site was built from the commit before them, so the live news were always one refresh behind.

## 1.3.3 (2026-12-31)

- News, recalls and dates refresh again: the audit in CI stopped the data job on `tar` and `node-forge`; both are held at their patched versions.
- The launch calendar shows only dates that lie ahead. A car launched in March, a guess ("could debut in July") or a race weekend no longer appears as a coming premiere, and a model year in the headline is no longer taken for the year of the premiere. Dates read before this change leave the list with their articles, within 14 days.

## 1.3.2 (2026-12-26)

New pictures for shared links and clearer production dates.

- Shared links have a new picture: the page itself above a band with the logo, the name and the address.
- Production dates that the EU registry glues into one string (the Ligier recall, for example) stand on separate lines.

## 1.3.1 (2026-12-25)

Small fixes.

- The small number plates of the makes in the news are 28 px high, so they stay easy to tap wherever they stand; at 24 px a browser could round them down.
- The update notice fits a phone: the words and the close button on one row, "Refresh" over the full width below, so nothing runs out of the box at 320 px.
- The support button hides while the accessibility panel is open, so the two no longer stand on each other.

## 1.3.0 (2026-12-07)

- Support in the masthead: a heart pill ("Wesprzyj" / "Support") before the language switch opens a small panel with GitHub Sponsors and Buy Coffee on hover, focus, click or tap, and closes on Escape, a click elsewhere or focus leaving it; from 1000 to 1199 px it shows only the heart, and the drawer ends with the two options as full-width buttons. The navigation now folds into the drawer up to 999 px (it used to wrap onto two lines between 900 and 979 px in Polish), and from 1360 px the tagline and the links are a little tighter so the row never wraps.
- The shared floating support button sits above the accessibility button (`public/support/`), and the footer leaves room for both below 1360 px, so they no longer cover the brand notice on phones. The service worker caches it, `/pwa.js` and the start pages at install, and the update notice keeps clear of the floating buttons.
- Support: GitHub Sponsors and Buy Coffee (buycoffee.to) as two equal buttons with their marks in the footer, on the front page and on the support page, both opening in a new tab; `.github/FUNDING.yml` carries both.
- Revline can be installed as an app: a manifest per language with a maskable icon, a service worker that keeps pages and data network-first (offline falls back to the last copy) and caches only hashed build files, a notice with a reload button when a new version is deployed, and an "Install app" button in the footer that appears only where the browser offers installation (with a Share hint on iOS).
- Search: titles of 50 to 60 and descriptions of 140 to 160 characters on every page in both languages, the make pages picking the longest wording that fits; a visible breadcrumb in every inner banner with a matching BreadcrumbList; WebSite, Person and an FAQPage built from the visible questions on the front page; a lastmod per page in the sitemap from the data it shows.
- Every JSON-LD block goes through one serializer that escapes `<`, `>`, `&`, U+2028 and U+2029, and the post-build CSP step inserts its tags literally, so `$&` or `$'` in a value stays as written. `npm run test:seo` checks the built heads, JSON-LD and sitemap and runs in `verify`.
- Inner pages: the "On this page" sidebar becomes a sticky lane of asphalt across the page, the current section marked by a signal-yellow road line, so feeds, recall cards and the garage get the full width. Jumps to a section land below the strip.
- Garage form checked again at 390, 600, 860, 1024 and 1440 px in both themes: the make list, the date picker and the helper text stay as rebuilt in 1.2.0.

## 1.2.0 (2026-12-03)

- A pit-garage identity in every detail: Saira cut wide for headings, plates and figures, Archivo for text; figures set as odometer drums under a tachometer scale with a red line; page heads close on a tyre-tread strip; asphalt grain on dark panels; page kickers set as number plates.
- Garage: the add-car form is laid out again: no truncated make list, labels and fields on one line, a live plate preview with the submit button aligned to the fields, helper text in its own row, and no empty space at the bottom of the card.
- Dark theme: native date pickers show a light icon on dark fields (the extra colour inversion is gone).
- One control height (44 px) and one radius for inputs, selects, buttons and the header group (language, theme, menu); square slider arrows with hover and active states; a custom checkbox; every disclosure arrow has its own padding.
- Recall filters use wider columns, so the order select is never cut off.

## 1.1.0 (2026-12-02)

- The Polish version is Polish: Polish headlines and recalls with a Polish text come first by default (a "Kolejność" switch restores newest first), English-only items keep their original text with an EN badge and `lang="en"`, and the recall registries' risk levels, notifying countries and NHTSA components are shown from a Polish dictionary.
- Six more Polish publishers: Autokult, Onet Moto, Spider's Web Autoblog, Elektromobilni.pl, Motocaina and Francuskie.pl (headline and link only). Polish headlines in the snapshot went from about 100 to over 220.
- A new look across every page: an asphalt masthead and footer under a lane marking, a PL/EN switch, live figures in every page banner, sliders for news topics, makes and recall makes, recall cards laid out as service bulletins, styled form controls and a route list of next steps.
- New banners and content for the support and accessibility pages.

## 1.0.0 (2026-12-02)

- A new front page: a road-photography hero with live figures and sparklines, a recall ticker, a live panel (today against a week ago, most recalled makes, status of the sources), news by make, garage and launch calendar teasers, how it works, FAQ, a support card and a closing call to action.
- Photo banners on every inner page, a licensed photo set (CC0, credited on the Sources page and in `public/credits.json`) and make logos next to every make.
- New type: Inter for text and Sora for headings and numbers, self-hosted.
- Garage: a hero with three widgets (recalls for your cars, next services, news for your makes) and an optional service date per car, stored in the browser.
- Inner pages: an "On this page" sidebar with scroll-spy, pagination kept in the address (10, 25 or 50 per page), next-step cards, subtle reveals and page fades that stop under reduced motion.
- English paths for both languages (`/garage/`, `/makes/`, `/accessibility/`, ...). The old Polish paths (`/garaz/`, `/marki/`, ...) redirect to the new ones.
- Fixed: font files returned 404 on nested pages; a hydration mismatch on the garage page; plate styling on pages without a link.

## 1.0.0-rc.1 (2026-12-01)

- The site is live at revline.dawidolko.pl: news feed by make and topic, EU Safety Gate and NHTSA recalls, a garage kept in the browser, a launch calendar and a page per make, in Polish and English.
- Data refreshed hourly from public feeds; every screen shows its sources and update time and labels stale data.
- Light and dark themes, a mobile menu, a back-to-top button, WCAG 2.2 AA checks with axe in both themes.
- Content-Security-Policy, safe external links, sitemap, structured data and Open Graph images.

## 0.1.0 (2026-11-30)

- The plan: features, data sources with their terms, architecture, technology stack, design direction and roadmap.
- The repository structure, the domain (revline.dawidolko.pl) and the GitHub Sponsors button.
