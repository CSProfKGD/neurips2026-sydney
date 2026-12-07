# NeurIPS Sydney conference companion

A personalized, static NeurIPS 2026 guide for a computer vision professor attending in Sydney, December 6–12. The daily guide covers vision, interpretability, 3D and 4D, world models, video, multimodal research, and generative modeling. All six Sydney main-conference invited talks are included.

The app offers daily briefings and top picks, chronological alternatives, posters grouped by session and topic, workshop highlights, speaker profiles, networking events, program search across all Sydney days, filters, bookmarks, and My Schedule. All displayed times and day boundaries use `Australia/Sydney` (AEDT during this conference). The top-right light/dark toggle dissolves between themes and honours reduced-motion preferences. The generated “CSProfKGD @ NeurIPS2026” wordmark is non-interactive; its PNG and generation prompt are in `public/brand/`.

Live app: https://csprofkgd.github.io/neurips2026-sydney/

Bookmarks stay in local storage for this browser and site address. Localhost bookmarks do not automatically appear on the hosted site or another device.

## Run locally

Use a standard Node.js 24 installation with npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Personal choices are saved in browser local storage. They stay on that browser and device. If browser storage is blocked, the app explains that choices only last for the current visit.

```sh
npm run data:validate
npm test
npx playwright install chromium webkit
npm run test:e2e
npm run build
npm run preview
```

The tests cover Sydney day boundaries, true and back-to-back overlaps, parent/child activities, poster windows, incomplete times, source parsing, all six invited talks, combined search and filters, persistence, theme transitions, and mobile layouts. Browser tests use a Toronto timezone to catch accidental device-local formatting. To use an existing compatible Chromium installation, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path. `TEST_BASE_URL` targets an already-running server, including a deployment under a repository subpath.

## Data and recommendations

- `data/conference.json` contains normalized Sydney calendar records, official paper-index authors and abstracts, selectively inspected details, source timestamps, and coverage limitations.
- `data/editorial.json` contains manually reviewed recommendations, daily briefings, featured picks, speaker profiles, and sourced workshop highlights. Recommendations explain the research connection; discovery keywords do not assign recommendation priority.
- `scripts/refresh-data.mjs` collects the public official Sydney calendar, normalizes and deduplicates entries, follows the Sydney paper-index links for author/abstract metadata, inspects selected detail pages, merges editorial highlights, validates the result, then replaces the dataset atomically.
- `src/lib/` keeps search, filtering, time formatting, storage, and conflict handling separate from UI components.

Refresh the public data with network access:

```sh
npm run data:refresh
npm run data:validate
npm test
```

Sources are cached for six hours in ignored `.cache/sources/`. For a fresh network check, remove that cache directory before refreshing. For a reproducible reparse of cached sources:

```sh
npm run data:refresh -- --offline
```

The refresher collects linked official paper-index metadata for existing Sydney records and individually checks curated poster IDs, explicit discovery IDs, oral papers, and a bounded set of other candidates. Index enrichment preserves calendar IDs and Sydney times and refuses conflicting conference-site matches. Collecting an abstract does not mean it has received editorial review. Cached source retrieval times remain unchanged during offline refreshes. A truncated calendar or excessive unexpected detail errors aborts publication and retains the previous dataset; `.cache/refresh-report.json` records unexpected detail errors.

Some workshop agendas and creative-track pages require conference registration. The browser's signed-in session is separate from the public-data script. Selected agenda facts checked through an authenticated browser are recorded with their source, verification time, and Sydney evidence in the editorial file. No cookies, session tokens, registration information, or private attendee details are stored. Recheck these manually curated agenda records when updating them; a public refresh does not automatically reverify them.

Start with the [official Sydney program](https://neurips.cc/virtual/2026/loc/sydney/calendar) and [conference dates](https://neurips.cc/Conferences/2026/Dates). Workshop organizer websites supplement event details. Keep tentative agendas labelled, preserve missing fields, and confirm Sydney participation before adding a recommendation. A coauthor listing alone does not confirm that person's attendance or speaking role.

Poster times are session windows, not reserved visit durations. Multiple saved posters in the same session do not conflict with one another. Competing sessions show a session-overlap note; unknown intervals produce an incomplete-timing warning. Workshops and their own talks do not create false conflicts.

## GitHub Pages

The production output is `dist/`. The app requires no server or runtime API keys. Hash routes work on direct navigation and reload without server rewrites.

1. Push this repository to the intended GitHub repository on `main`.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions**.
3. Run the included **Deploy conference companion** workflow, or push to `main`.

The workflow validates data, runs unit and desktop/mobile Safari browser tests, obtains the Pages base path, builds, uploads the static output, and deploys. Automatic data refresh is separate from deployment; commit reviewed data changes to publish them.

For an explicit project subpath build:

```sh
BASE_PATH=/your-repository/ npm run build
```

With no `BASE_PATH`, Vite uses relative asset paths. Conference data is emitted as static JSON assets and loaded using base-aware URLs. Repository: https://github.com/CSProfKGD/neurips2026-sydney . GitHub Pages is configured at https://csprofkgd.github.io/neurips2026-sydney/ using GitHub Actions.

## Coverage and handoff

The current dataset contains 6,519 public Sydney calendar entries plus 11 selected workshop highlights, 81 editorial recommendations, and 17 speaker profiles. It includes all six main-conference invited talks. Search covers every collected title, authors on 6,300 records, and 6,303 abstracts. Of 6,075 Sydney posters, 6,072 have official author metadata. Daily-guide searches return date-grouped results across the full Sydney program, including uncurated papers; clearing the query restores the selected day and section. Topic, type, and priority filters still apply, with an action to clear filters while keeping the query. My Schedule searches only saved events. The app displays its source-check time and expandable coverage notes. Individual event facts can change after collection.

See [AGENTS.md](AGENTS.md) for implementation conventions and validation requirements, and [CONTEXT.md](CONTEXT.md) for the research profile, decisions, current status, and the deferred teaser-video requirements.

## Current coverage audit

The refreshed public Sydney calendar has 6,518 entries plus 11 retained editorial agenda highlights. All 6,075 poster records were screened with broad discovery rules; all 92 oral titles were screened, and 73 selected complete abstracts received a substantive review in this update. There are 167 presentation recommendations, including 97 poster papers and 20 individual oral talks. Oral and poster presentations retain separate IDs. See [coverage audit](reports/coverage-audit.md), [source and review records](data/curation-audit.json), and [schedule changes](reports/schedule-changes.json). This is not an exhaustive manual review of every abstract.

The daily itinerary includes saved events alongside curated options and appears before top picks. Orals has individual highlights and a disclosure for the complete oral program. Poster discovery opens the full program for the current topic/day without requiring a curated priority. Bookmarks remain browser-local.

```sh
npm run data:refresh-index
npm run data:audit
npm run data:validate
```

The fast public refresh obtains the calendar and linked official author/abstract indexes, retains older selective detail-page and authenticated agenda observations, validates completeness, and replaces data atomically. It does not reverify authenticated observations. `-- --from-cache` requires an existing ignored `.cache/paper-audit/` snapshot. `data:audit` recomputes the discovery inventory from the current dataset and committed editorial review decisions; it does not perform a new human abstract review or advance its review timestamp. `data/id-aliases.json` preserves a retitled research-talk placeholder's bookmark ID. A removed past Expo entry is recorded in the schedule-change report; saved missing IDs remain retained locally.
