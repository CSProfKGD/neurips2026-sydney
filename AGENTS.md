# Instructions for coding agents

## Purpose and scope

Build and maintain a personalized NeurIPS 2026 conference companion for a computer vision professor attending in Sydney, Australia. Read [CONTEXT.md](CONTEXT.md) for the user's interests, product requirements, decisions, and current status before starting work.

Include Sydney conference content only. Verify each event's Sydney location or inclusion in the official Sydney program. Exclude Atlanta-only, Paris-only, and online-only activities from the dashboard. A paper's acceptance at NeurIPS does not establish that it has a Sydney presentation. Keep events with an unverified conference site out of published recommendations until their site is established. A broadcast explicitly listed as part of the Sydney program may be included with its attendance format stated.

The dashboard is implemented locally. Read the current status and validation results in CONTEXT.md before continuing. GitHub Pages uses the CSProfKGD/neurips2026-sydney repository and https://csprofkgd.github.io/neurips2026-sydney/ . Deployment runs through the existing GitHub Actions workflow. Follow the user's active request and preserve their live preview choices.

## Architecture

The application uses React, TypeScript, and Vite with npm and a lockfile. It builds as static files for GitHub Pages without a dedicated backend. README.md documents the runnable commands.

| Area | Intended responsibility |
| --- | --- |
| `src/components/` and `src/views/` | Reusable UI and daily, Today, and My Schedule views |
| `src/lib/` | Pure recommendation, search, filtering, time, and scheduling logic |
| `src/types/` | Shared event, source, recommendation, and preference types |
| `data/` | Versioned, structured conference records, recommendations, and source metadata |
| `scripts/` | Reproducible collection, normalization, deduplication, and validation |
| `.github/workflows/` | Production build and GitHub Pages deployment |

Daily-guide text search must search the full Sydney program across all conference days, including uncurated papers. Show date-grouped results and make active filters clear; clearing the query must restore the selected day and section. My Schedule searches saved events. Daily Itinerary merges curated recommendations and bookmarked events for the selected day; Overview must retain saved posters/orals and saved entries beyond its suggestion cap. Saving does not assign an editorial priority. Preserve these distinctions in regression tests.

Keep collected facts separate from editorial recommendations and rendered components. Use structured JSON data imported at build time or loaded as static assets. Refresh data through scripts without changing application source; publish refreshed static assets through the deployment pipeline as needed.

## Development conventions

- Use npm with a committed lockfile and TypeScript with strict checking. Keep dependencies small and justified by a concrete need.
- Keep UI components focused and put independently testable domain logic outside React. Avoid embedding conference records in JSX.
- Use stable event IDs for bookmarks and schedule entries. Preserve IDs across source refreshes and explain removals or rescheduled events.
- Keep browser storage versioned. Handle missing, corrupt, or unavailable local storage gracefully and avoid losing saved choices during data refreshes.
- Use Vitest for domain logic and Playwright for critical browser flows once the application is implemented. Test behavior and meaningful failure cases.
- Once tooling exists, document exact setup, development, data refresh, validation, test, production build, and deployment commands in a README. Do not describe proposed commands as runnable before implementing them.
- Before editing, inspect the repository and existing instructions. Preserve user work and avoid unrelated changes.

## Data collection and refresh

1. Start from the [official 2026 conference site](https://neurips.cc/Conferences/2026) and [official dates page](https://neurips.cc/Conferences/2026/Dates). Follow current Sydney schedule and event links from those sources rather than guessing URLs or API endpoints.
2. Collect Sydney orals, posters, invited talks, keynotes, workshops, workshop talks and panels, tutorials, expo activities, and relevant social or networking events. Inspect workshop agendas for individual speakers and talks.
3. Follow the Sydney paper-index page to its linked official paper and abstract JSON sources. Enrich existing calendar records by official ID and matching title; do not import other conference sites or replace calendar-local times. Preserve source timestamps and report author/abstract coverage separately from individually inspected detail pages.
4. Supplement the official program with authoritative workshop and organizer sites, paper repositories, project pages, and researcher websites. Use paper abstracts and researcher backgrounds to support relevance assessments; they do not independently confirm attendance or presentation times.
5. Record source URLs and retrieval timestamps. Keep source confirmation distinct from recommendation priority. Use explicit confirmed, tentative, or unverified status and identify which details remain uncertain.
6. Deduplicate listings using official identifiers where available, then normalized title, speakers, session, and time. Preserve distinct presentations of the same paper and workshop parent/child relationships.
7. Validate normalized records and manually review ambiguous matches, conflicting sources, missing schedules, and high-priority recommendations. Prefer the official program for conference logistics; record unresolved disagreements instead of silently choosing a value.
8. Publish validated data with a last successful data update timestamp, source provenance, and a coverage summary. Failed or partial refreshes must not silently replace validated data with incomplete results.

Each event should support a stable ID; Sydney site evidence; title; authors or speakers; presentation type; topic tags; local date; start and end time when known; venue, room, poster number, and session when available; parent event when relevant; paper, project, and official listing links; source metadata; and verification status. Store recommendation priority and its specific rationale separately or as a distinct recommendation record keyed by event ID.

Use explicit null or absent values for unavailable details and render them as unknown or awaiting confirmation. Never fabricate times, durations, locations, speakers, poster numbers, links, or event details. Never use placeholder events in the delivered dashboard. Synthetic test fixtures must be isolated from production conference data.

## Personalization

Use the interests in CONTEXT.md to assess substantive relevance. Examine abstracts, workshop descriptions, and speaker research where available. Keywords can support discovery but cannot be the sole basis for ranking.

Use these exact user-facing priority labels:

- Must see: Directly aligned with the user's research or exceptionally noteworthy.
- Highly recommended: Strongly relevant or intellectually complementary.
- Worth exploring: Potentially interesting, with lower priority.

Explain the specific connection to the user's research. Distinguish source facts from editorial judgments about novelty or likely influence. Include promising work beyond the core topics when the rationale is clear. Identify prominent computer vision researchers in workshop talks and panels as well as main conference talks; confirm their Sydney appearance before recommending attendance.

## Dates, schedules, and conflicts

- Use the IANA timezone `Australia/Sydney` for displayed times, day grouping, Today, and data update labels, regardless of the device's timezone. Preserve timezone offsets when normalizing timestamps.
- Provide navigation for December 6–12, 2026, subject to authoritative schedule updates. Outside conference dates, Today should explain that no conference day is active and offer navigation to the conference days.
- Keep itineraries chronological and practical. Show competing recommendations and alternatives rather than hiding overlaps.
- Detect overlaps only when event intervals are known. Back-to-back intervals are not an overlap. Missing start or end times must be labelled as incomplete and must not produce a false claim that the schedule is conflict-free.
- Treat a workshop and its own talk as a parent activity and a contained activity, avoiding a misleading self-conflict. A poster session window does not imply that each poster requires the entire window; disclose session overlap without assigning invented visit durations.
- Distinguish confirmed time conflicts from any travel guidance. Do not invent walking times between rooms.

## Interface and visual design

Implement every daily section and interaction listed in CONTEXT.md. Make key time, room, priority, and relevance information easy to scan on a phone while walking around the venue.

Use the shared typography tokens in `src/styles.css` for matching text roles across cards, timelines, speakers, dialogs, and responsive layouts. Keep body, control, and metadata sizes consistent between desktop and mobile; adapt display headings and spacing to the viewport.

Use exceptional typography, clear hierarchy, generous but purposeful whitespace, restrained colours, elegant cards, subtle depth, and consistent icons. Balance information density with readability. Keep light and dark modes accessible. Give priority levels clear text labels and visual differentiation beyond colour alone.

Avoid excessive gradients, decorative animation, oversized badges, unnecessary effects, and generic administrative dashboard layouts. Use smooth, purposeful microinteractions, honour reduced-motion preferences, and keep controls keyboard accessible with visible focus states and suitable touch targets. Use semantic HTML and accessible labels.

## Static hosting and privacy

- Support a GitHub repository subpath through Vite's configured base path. Use base-aware asset and data URLs.
- Use hash-based navigation for shareable day and schedule views so direct links and reloads work without server rewrites.
- Store bookmarks and preferences on the device in local storage. Explain this device-local persistence without implying account sync.
- Keep the top-right theme toggle available on mobile. Dissolve the full page between light and dark modes using the View Transitions API, with the existing snapshot fallback; respect reduced motion. Keep branding non-interactive and text-only, with no adjacent aperture/viewfinder symbol. Preserve the selected day when navigating between views.
- The user's device is an iPhone 18 Pro Max. Maintain comfortable touch targets, readable text, safe-area insets, and portrait/landscape layouts. Playwright's available large-phone Safari descriptors are representative; do not claim testing on physical iPhone 18 hardware.
- Keep API keys, credentials, private attendee information, and browser storage out of committed data and deployed assets. Any collection credentials must remain in local environment variables or GitHub Actions secrets.
- Build and deploy through GitHub Actions once implemented. Verify generated files and direct navigation under the actual repository subpath before calling deployment complete.

## Validation before completion

Run the checks appropriate to the implemented changes and report actual results. Before declaring the dashboard complete, verify:

- Conference facts and Sydney eligibility against authoritative sources; inspect all Must see recommendations and document remaining coverage gaps.
- Record IDs, deduplication, source links, missing information, timestamps, parent/child relationships, and date/time validity.
- Sydney day boundaries when the device is elsewhere, Today inside and outside the conference, back-to-back and overlapping events, unknown intervals, and workshop/poster scheduling cases.
- Day navigation, combined filters, title/author/speaker/keyword search, empty results, bookmarks, My Schedule, and persistence across reloads and data refreshes.
- Light and dark modes, keyboard navigation, readable contrast, reduced motion, and mobile, tablet, and desktop layouts. Inspect rendered pages for visual quality.
- Type checking, relevant automated tests, the production build, and GitHub Pages subpath navigation and asset loading.

Document incomplete coverage, unavailable details, untested behavior, and remaining limitations. A successful build alone does not establish factual accuracy or a usable schedule.

The user also includes Generative modeling among core interests. Keep the itinerary above curated top picks; retain both session-level top picks and individually highlighted oral papers in the dedicated Orals tab. Discovery matches must remain distinct from editorial priority. `data/curation-audit.json` and `reports/coverage-audit.md` record actual review coverage and limitations; do not advance manual review timestamps when merely recomputing discovery. Preserve explicit ID aliases during every refresh.

Useful commands are `npm run data:validate`, `npm test`, `npm run test:e2e`, and `npm run build`. Refresh public sources with `npm run data:refresh`; an offline reparse requires an existing ignored source cache and `-- --offline`. Editorial agenda highlights require manual source review. Public refreshes do not reverify authenticated browser observations.

All six Sydney main-conference invited talks must remain included in the daily guide, including those outside the core research topics. The source and domain tests enforce complete invited-talk coverage.

## Background webpage review

The user explicitly requires an independent webpage-review subagent to run in the background throughout webpage finalization, without repeated user invocation. Automatically send each meaningful revision for review until the user approves the final webpage. On mobile, keep the selected-day heading compact and the longer briefing expandable so recommendations appear early. Inspect the rendered desktop and mobile experience, including unfiltered, narrow-topic, sparse and empty results, unequal column heights, and relevant conference/workshop day views. Preserve live user choices and surface actionable findings. Report the states actually inspected and limit readiness judgments to that coverage. An idle reviewer can be resumed for the next revision; do not claim continuous observation between reviews. This webpage review is separate from the mandatory creative-director review of the later teaser video.

## Teaser video

The webpage was approved December3,2026. Preserve it. All20second `teaser/` cuts and earlier30second V3/V4/V5 are rejected/superseded history. Work in `commercial30/`. Active V12 direction and exact frame map are in `TREATMENT-V12.md`, `TIMELINE-V12.json` and CONTEXT.md. User taste overrides prior reviewer passes. No video has user approval.

Use the user-selected Surkin Tiger Rhythm recording at native rate, continuous source3.840–33.840. Select actual exposed percussion accents before picture; proximity to any small audio transient alone is insufficient. No tempo change, source-section rearrangement or constructed ending. Commercial recording rights are not CC BY; document private-review/public-licence distinction. No voiceover, URL or in-picture attribution. The user refuses to share the URL; omit it and never ask again or publish to obtain it.

Start genuinely blank white. Added typography is always BLACK semibold600 on typography-only white screens. Keep text and actual UI in separate shots. No added labels/captions over product, berry type or inverted title cards. Use connected word append/re-centering and purposeful emphasis. Exact final line is “See you in Sydney 🇦🇺” without a period.

Latest V12 overrides: this is the final premium-edit round requested before shipping. Preserve the approved app. One black-on-white “My conference.” chapter replaces individual Workshops/Orals/Posters labels. Follow it with complete genuine workshop and oral cards, then a fresh DreamWorld poster held for a full bar. Use real responsive captures and exact native rounded masks on full-viewport 2D images, without source-plane rims. The new hero cards fit within 1500×846 film pixels. Keep the sequential Kristen Grauman and Tsung-Yi Lin cards. Give the mobile layout about 1.43 seconds before the whole phone, then keep the invitation last.

TIMELINE-V12.json is the frame authority and exactly matches review/percussion-final-v12-frame-map.json. The fresh audit independently verifies source offset and per-event leading edges. Search now lands at 584 on a primary kick, replacing a lighter high-percussion accent. Apply only the eight corroborated one-frame corrections recorded in that map. Do not apply a uniform picture/audio shift, chase envelope maxima or claim every intentional opening/flag accent is a primary quarter. Ambiguous frame-boundary cases remain conservative. Music is unchanged.

There are 37 static states and 1,800 frames at 60 fps. Full fresh render and actual encoded review are required; no old frozen-prefix assumption applies after the small opening corrections. Validate all new card corners/titles, search landing, larger chapter, speaker holds, mobile/device sequence and fixed final sentence. Keep all copy black, all size/scene/phrase changes hard cuts and all added text separate from UI. No video has user approval yet; a shipping request does not establish public music rights.

Use genuine app viewport context with margins, real responsive layouts and the same saved paper. Do not map tight rectangular card/search crops onto exposed3D planes, which creates square rims and sliced controls. Exact rounded alpha masks are required for isolated week cards. Keep source boundaries intersecting UI beyond the film edge. Phone rails must be present behind the contracting viewport, with status/notch safe areas clear. Every camera move must reveal information or an actual device/layout change; do not add incidental drift or slow pushes through already readable papers.

The user explicitly requires an independent advertising creative-director subagent. It must critique treatment before production, preflight all product shots/motion extrema/corners/type/legibility before a user-facing preview, inspect the actual complete encoded commercial, issue timestamped actionable critique and reassess revisions. Source inspection alone is insufficient. Repeat until user approval or concrete limitations are documented. Do not surface unreviewed staging images as passed previews. Resume the existing reviewer for each meaningful revision.

Direct subjective listening is unsupported; disclose this and use decoded frames, actual AAC/PCM comparison and percussion-band/timing analysis. Never claim by-ear or unqualified audiovisual approval. Review the whole edit's pacing, accent hierarchy and purposeful movement as well as technical defects. Deliver1080pminimum16:9, preferably60fps,H.264socialMP4, high-quality master, complete source, storyboard/shotlist, beat/frame map, licence/attribution, reviews and reproduction instructions.

## Documentation maintenance and handoff

Keep AGENTS.md focused on operational instructions, architecture, conventions, and validation. Keep CONTEXT.md focused on user intent, product requirements, decisions, verified conference facts, and current status.

Update both when implementation changes their content. Record significant decisions, implemented capabilities, data coverage and refresh dates, actual validation results, limitations, and concrete next steps. Keep planned and implemented work distinguishable. A new session must be able to continue using the repository alone, without access to the original attachment or this chat.

