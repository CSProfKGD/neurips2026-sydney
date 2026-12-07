# NeurIPS 2026 Sydney conference companion

Last updated: December 7, 2026 (Toronto; December 8 in Sydney).

## Purpose and attendee

The user is a computer vision professor attending NeurIPS 2026 in Sydney, Australia. Build a personalized, day-by-day dashboard that helps them find relevant research, prominent speakers, workshops, and networking opportunities without navigating the entire conference program.

Sydney content only is an explicit user requirement. Exclude events exclusive to Atlanta, Paris, or online attendance. Verify that a presentation or activity belongs to the Sydney program before including it in recommendations. A NeurIPS paper acceptance or a speaker's general conference participation is insufficient evidence of a Sydney appearance. Keep uncertain site assignments out of published recommendations until verified.

The intended result is a polished, functional conference companion that is convenient on a mobile phone while moving around the venue, and useful on tablet and desktop.

## Research interests and recommendation criteria

The user has broad interests in computer vision and deep learning, with particular emphasis on:

- Mechanistic interpretability, especially vision and multimodal models.
- 3D and 4D modeling, reconstruction, and generation.
- World models.
- Generative modeling, including diffusion, flow-based and autoregressive methods and visual/3D/video generation.
- Video understanding, representation learning, and generation.
- Vision-language and multimodal models.

Prioritize these areas while surfacing emerging directions, innovative papers, and potentially influential work outside them. Evaluate abstracts, workshop descriptions, and speaker research backgrounds where available. Keyword matching alone is insufficient.

| Priority | Meaning |
| --- | --- |
| Must see | Directly aligned with the user's interests or exceptionally noteworthy |
| Highly recommended | Strongly relevant or intellectually complementary |
| Worth exploring | Potentially interesting but lower priority |

Each recommendation needs a concise explanation of the specific research connection. Claims about novelty or influence should be supported or clearly presented as editorial assessments.

Show title, date and Sydney local time, venue/room/poster number, authors or speakers, research topic tags, presentation type, priority, relevance explanation, and links to the paper, project page, and official listing wherever available. Clearly label missing or unverified details.

Identify prominent computer vision researchers throughout the Sydney program, including invited workshop speakers and panelists. Explain their relevant research contribution rather than relying on prominence alone.

## Verified conference information

The [official NeurIPS 2026 dates page](https://neurips.cc/Conferences/2026/Dates) was checked on December 3, 2026. It lists the following Sydney dates:

| Date in 2026 | Activity |
| --- | --- |
| December 6 | Expo day |
| December 7 | Tutorial day |
| December 7–10 | Exhibit hall open |
| December 8–10 | Main conference |
| December 11–12 | Workshops and competitions |

The Sydney conference window is December 6–12, 2026. Use `Australia/Sydney` for all displayed times and day boundaries, including Today, regardless of the user's device timezone.

Start data discovery from the [official 2026 conference site](https://neurips.cc/Conferences/2026) and its Sydney-specific program links. Recheck current listings during collection and refreshes. The broad calendar and the public Sydney program have been collected. Selected event details and workshop agendas have been inspected, including a signed-in official robotics agenda rechecked with Australia/Sydney selected. Source evidence and timestamps are stored with the records; event-level coverage remains selective.

## Required coverage and daily experience

Cover relevant Sydney workshops; main conference oral and poster presentations; invited talks and keynotes; talks by prominent computer vision researchers; workshop talks and panels; social events, receptions, meetups, and networking opportunities; and other noteworthy activities. Include relevant tutorial and expo content within the Sydney conference window.

Each conference day must provide:

| Section | Content |
| --- | --- |
| Daily briefing | Concise overview of the day's highlights |
| Top picks | Curated selection of the most important events |
| Recommended itinerary | Chronological, practical schedule with conflicts and alternatives |
| Poster shortlist | Relevant posters grouped by session and research topic |
| Prominent speakers | Researchers worth seeing that day |
| Workshops | Relevant workshops and particularly interesting individual talks or panels |
| Networking and social events | Relevant opportunities outside formal research presentations |

The interface must support quick day navigation, a dedicated Today view, topic/type/priority filters, search by title/author/speaker/keyword, individual bookmarks, a personalized My Schedule view, conflict indicators, and direct official-resource links. Persist bookmarks and preferences in local storage.

Surface overlapping options instead of silently removing them. Avoid inventing times or durations to fill an itinerary. Show uncertainty when incomplete timing prevents reliable conflict detection. Today must use the Sydney date and offer conference navigation when viewed outside the event window.

## Design decisions

Aim for a premium, Apple-inspired consumer application with exceptional typography, clear hierarchy, generous whitespace, restrained colours, elegant cards, subtle depth, carefully designed icons, and smooth, purposeful microinteractions.

Keep important information visible without excessive scrolling or interaction. Balance information density with clarity. Differentiate priorities clearly, support light and dark modes, and provide responsive desktop, tablet, and mobile layouts with accessible controls and excellent readability.

Avoid excessive gradients, decorative animations, oversized badges, unnecessary effects, and generic administrative dashboard aesthetics. Honour reduced-motion preferences and support keyboard use alongside touch.

## Technical approach

The application uses React 19, TypeScript, and Vite with npm and a lockfile. The daily guide, full program, and My Schedule use hash routes. Conference data and editorial recommendations are emitted as separate static JSON assets.

Keep conference records in structured, reusable data files. Separate source collection and normalization, recommendation logic, scheduling logic, and presentation components. Record stable event IDs, source evidence, verification status, and refresh timestamps. Keep facts distinct from editorial recommendations.

Use reproducible collection and validation scripts to refresh data without rewriting the application. Prioritize official NeurIPS sources, then authoritative workshop and organizer sites, paper repositories, project pages, and researcher websites. Deduplicate repeated listings while preserving separate presentation occurrences. Never fabricate conference details or publish placeholder events.

Host the static application on GitHub Pages using GitHub Actions. Support repository subpaths for assets and data, and use hash-based navigation so direct links work without server rewrites. No dedicated backend is required. Keep keys, credentials, and private information out of deployed assets. Store personal bookmarks and preferences on the device; cross-device synchronization is outside the current requirements.

Vitest covers domain and source logic. Playwright covers desktop, narrow-phone, and large-phone Safari portrait/landscape flows. README.md documents the runnable setup, development, refresh, validation, test, build, and deployment commands. [AGENTS.md](AGENTS.md) contains the operating instructions and validation requirements.

## Current project status

As of December 3, 2026 (the user's Toronto date):

- The dashboard is implemented and available in the local preview. It has daily briefings, featured recommendations, chronological options, all six main-conference invited talks, a poster shortlist grouped by session/topic, workshop highlights, speaker profiles, networking, search, combined filters, bookmarks, My Schedule, and conflict indicators.
- The dataset has 6,519 public Sydney calendar entries, including 6,075 posters, plus 11 selected workshop highlights. There are 81 editorial recommendations and 17 speaker profiles. Official source collection enriched 491 records with selectively inspected details or matched oral-paper metadata.
- All displayed dates and times, Today, and source-check labels use Australia/Sydney. The official site originally displayed America/Toronto in the user's signed-in session. After the user switched that profile to Australia/Sydney, the robotics agenda was rechecked directly in AEDT. It confirmed Kristen Grauman at 08:30, Hang Zhao at 11:30, Paul Liang at 14:00, Tsung-Yi Lin at 14:30, demos at 15:15, and the panel at 16:15 on Friday, December 11. These are already Sydney-local values; do not convert them again.
- The top-right light/dark toggle performs a full-page dissolve. It uses native View Transitions where available and an inert snapshot fallback elsewhere, and honours reduced motion. Theme, filters, selected day, and bookmarks persist locally.
- The user prefers quieter card borders. Coloured borders that wrapped around rounded corners were removed in favour of subtle uniform borders and depth.
- Branding is non-interactive. Clicking the logo must not navigate or change the day. The user requested replacement branding with a generated, professional, Apple-inspired logo reading exactly “CSProfKGD @ NeurIPS2026”. The user subsequently requested removal of the adjacent aperture/viewfinder symbol. The text-only transparent wordmark is integrated at public/brand/csprofkgd-neurips2026-text-only.png. The original asset is retained, and generation/edit notes are stored alongside both assets.
- The user's target phone is an iPhone 18 Pro Max. The layout has mobile safe-area spacing, comfortable controls, a sticky mobile header, and horizontally scrollable day/topic/section navigation. The test library has no exact iPhone 18 descriptor; representative large-phone Safari viewports are used without claiming physical-device testing.
- Validation: 17 domain/data tests and 28 browser tests pass across desktop, narrow mobile, and large-phone Safari portrait/landscape. A further 21 production-build checks pass under /neurips2026/, including logo loading, deep links, persistence, themes, and desktop/Safari portrait/landscape layouts. The strict TypeScript check and production build pass. The logo has been visually inspected in both themes and at a representative large-phone viewport.
- Publication update (December 5, Toronto): the GitHub Actions Pages workflow is configured for CSProfKGD/neurips2026-sydney. Origin is https://github.com/CSProfKGD/neurips2026-sydney.git and the live site uses https://csprofkgd.github.io/neurips2026-sydney/ . Publication validation is recorded below.

The independent webpage reviewer has inspected rendered desktop and representative 440 × 956 Safari layouts. It confirmed the symbol removal and judged the visual foundation strong and ready for user review. Its mobile density feedback led to a compact day heading and an expandable briefing, bringing recommendations earlier on screen. Remaining review suggestions are to group concurrent oral tracks into one clear choice, reduce repeated event summaries in Overview, and use more informative daily briefing headings. These are review findings, not final user approval or a fresh data audit.

The user identified an awkward desktop gap when a narrow topic filter leaves one itinerary entry beside the taller research sidebar. Overview now keeps itinerary, posters, and networking in one independently flowing main column. The reviewer must explicitly check sparse/empty filtered states and unequal column heights, on desktop as well as mobile. The exact reported Tue December 8 + Interpretability desktop state has now been visually confirmed fixed: the poster heading follows the single itinerary row while the taller sidebar continues independently. TypeScript/production build and four targeted desktop/mobile Safari filtering and layout checks passed. The broader rendered review also checked empty, unfiltered, workshop, and mobile states. It identified an empty itinerary bar and misleading filter-empty descriptions; these now use explicit, filter-aware feedback instead of implying that the day has no events.

Font sizes now use a shared scale in `src/styles.css`: 17px event, speaker, and briefing titles; 15px descriptions; 14px controls, priorities, times, and rooms; 13px authors and supporting notes; 12px labels and provenance. Matching roles keep these sizes across desktop and mobile. Section and display headings adapt to the viewport. Conflicting responsive size overrides were removed. The briefing disclosure uses a visually hidden accessible label, and compact phone layouts omit its duplicated date and reduce navigation spacing instead of shrinking text.

The user found that searching “Derpanis” or “Cross-Model Circuit Discovery” returned no result. Two causes were fixed: the daily Overview was searching only curated picks, and the selective detail collection omitted these author lists. A nonempty daily-guide query now searches the full Sydney program across days and shows date-grouped results, including uncurated papers. Clearing it restores the selected day/section. Other filters still apply and can be cleared while retaining the query. My Schedule remains limited to saved events. The official Sydney paper-index page linked public paper/abstract JSON sources, which now reproducibly enrich existing calendar records by ID/title without changing their IDs, site eligibility, or local times. “Derpanis” finds Cross-Model Circuit Discovery (December 8, 17:00–20:00, poster S517) and AVIS (December 9, 17:00–20:00, poster S3717). HalluciText is listed in Paris and remains excluded. Author listing does not establish who will present or attend. Source retrieval timestamps are retained; the calendar itself was not freshly recollected by the offline reparse.

Latest typography/search revision validation: 20 domain/source tests pass; data validation confirms all 6,530 Sydney records and 81 recommendations; strict TypeScript and the production build pass. Twelve targeted browser checks pass across desktop Chromium, narrow-phone Chromium, and large-phone Safari portrait/landscape, covering exact-title and author search outside the shortlist, date grouping, matching-author visibility, filter intersections and reset, restoring the selected day, empty results, and phone briefing visibility. A preceding full browser run passed 35 of 36 cases; its one mobile-density failure was corrected and passes in the targeted rerun. The independent reviewer inspected actual desktop/phone renders and confirmed search results, author details, filter recovery, typography consistency, and the initial mobile event name. Its final polish findings led to an explicit matching-author line and search-specific empty feedback, which it rechecked and confirmed resolved. The complete first event title is visible initially at 440 × 763.

The user explicitly approved the final webpage on December 3, 2026, after the typography and search fixes. Video production is now authorized. The standing webpage review phase is complete; reopen it for later webpage revisions. An independent webpage-review subagent is now a standing part of finalization: automatically review meaningful revisions in the background, without requiring the user to invoke it. Surface actionable findings and preserve the user’s live preview choices. This is separate from the deferred teaser-video creative review.

## Data coverage and limitations

The app searches all collected titles, authors on 6,300 records, and 6,303 abstracts. Official paper-index metadata covers 6,164 records, including author names on 6,072 of 6,075 Sydney posters. Metadata collection is distinct from editorial review; the current data is not an exhaustive relevance review of every abstract. Recommendations are an editorial shortlist with specific research connections, not a claim of complete paper coverage.

Some official pages and detailed workshop schedules require registration. Public collection scripts do not reuse browser credentials. Selected authenticated agenda observations are retained as sourced editorial facts, without cookies or personal registration information. Public refreshes do not automatically revalidate those manual agenda observations.

Tentative organizer schedules remain labelled. Missing times, talk titles, rooms, and poster numbers remain unavailable rather than being inferred. Some oral talks have a known start but no separately published end time. Workshop-level speaker listings without an assigned talk time link to the parent workshop. Poster windows remain flexible visit windows. No walking times or visit durations are invented.

The displayed data-check time is based on source retrieval; an offline reparse does not claim a new verification time. Recheck live official listings before attendance.

## Review and deployment

The webpage is approved and available in the local preview. The development server is intentionally retained while review is pending. GitHub Pages publication has now been configured at https://csprofkgd.github.io/neurips2026-sydney/ . Final webpage approval has been received; proceed with the teaser brief below.

## Active 30-second commercial — V12 final premium-edit round

The user authorized one focused final round after the V11 critique and wants to ship after review. Preserve the approved dashboard. No video has user approval yet and nothing is published. The current candidate is `commercial30/output/my-neurips-30-v12.mp4`, with a matching ProRes 422 HQ / PCM24 master. `TREATMENT-V12.md` and `TIMELINE-V12.json` are authoritative. Earlier versions are retained as review history. The user refuses to share a URL; omit it and never ask again or publish to obtain one.

### What changed

The middle now uses one “My conference.” chapter at 160px, replacing the repetitive Workshops → Orals → Posters label pairs. Genuine format badges identify each product shot. A complete workshop card and oral card use actual 760px responsive captures; a fresh DreamWorld poster uses the actual 440px layout and holds for a full musical bar. It replaces the third Addressable Memory exposure. All targets retain native UI text, borders, rounded corners and padding, with no exposed rectangular plane or added caption. The wider cards lead to a taller poster and then the sequential Kristen Grauman / Tsung-Yi Lin profiles.

Whole benefit phrases remain, followed by the recurring saved Cross-Model paper in desktop, mobile and the physical phone. The mobile close now holds about 1.43 seconds; the whole phone gets about 0.97 seconds. The invitation remains last, with a centred flag appearing beneath the fixed sentence. No period, URL, voiceover or in-picture attribution. Every scene/size/phrase change is a hard cut; no smooth zoom or incidental movement was added. The approved app/data are unchanged.

### Fresh primary-percussion audit

A separate agent independently reanalysed actual encoded audio rather than trusting the old fitted phase. It confirmed the native source offset of exactly 3.840 seconds at film 0.5, 9, 18 and 28 seconds, with normalized correlations above 0.99988. There is no track restart, time stretch or accumulating drift.

The meaningful hierarchy error was the search reveal: the previous frame569 landed near a lighter high-percussion accent. V12 moves it to frame584 on the following primary kick, giving both My interests and query/results about 0.96 seconds. Eight corroborated one-frame corrections tighten clear leading-edge errors: Are8, full question109, I AM152, world728, conference872, Speakers1160, My NeurIPS1448 and flag1700. Ambiguous frame-boundary cases are retained rather than applying a blanket offset. Accepted strong opening syncopation and the closing flag fill are explicitly distinguished from regular primary quarters.

The current later map is conference872 → workshop929 → oral987 → DreamWorld1044 → Speakers1160 → Grauman1217 → Lin1275 → Less searching1332 → More discovering1390 → My NeurIPS1448 → desktop1505 → mobile1534 → whole phone1620 → Sydney1678 → flag1700 → end1800. All canonical cues exactly match `review/percussion-final-v12-frame-map.json`. Full fresh rendering produced 37 static states and 1,800 frames; there is no frozen-prefix claim after the small opening corrections.

### Actual validation and review

The independent numerical check decoded all 1,800 actual MP4 frames at 320×180. All 36 intended transitions occur at canonical frames, with no unexpected cuts. The full decoded audio is byte-identical to V11, preserving the verified native source offset and rate. Actual SHA256: `e3fd8ba8283fd44eb9de2199cb33f2b5cd8c367f10b6ad836ef75ebb54836e74`. See `review/percussion-v12-encoded-verification.json` and `.md`, plus `percussion-final-audit.*` and the named frame map. Selected sharp-edge residuals are at most 10.25ms. This does not constitute subjective hearing or prove emotional musical energy.

Actual technical checks pass: 30.000 seconds, 1,800 frames, 1920×1080, 60fps, H.264 BT.709 / AAC48kHz stereo, −16 LUFS / −4.45dBTP and a clean full decode. Master probe confirms 1080p60 ProRes422HQ10bit with PCM24bit48kHz. Root opening checks confirm a genuinely blank start, stable phrase holds, an instantaneous I AM size change, complete 1,839px ink width and balanced ~40px side margins. All 111 source held-state comparisons are stable, maximum mean RGB difference 0.000054 on a 0–255 scale. Production syntax checks pass; app tests were not rerun because app/data are unchanged.

The independent director approved the chapter structure and new product staging: complete native badges/titles/corners, no rectangular rims or heading fragments, useful wide-to-tall variation and a justified full-bar poster hold. Full-resolution actual encoded creative reassessment passed with no blocking P0/P1 in `review/film-v12-reassessment.md`: 228 exact decoded frames, 10 sheets and 147 actual held-state checks (maximum mean RGB difference 0.01590/255). It confirms complete native cards, a coherent shared chapter, a fresh full-bar poster and fixed invitation text before/after the flag. Brief cards support recognition, not full reading. No subjective listening is available; never describe numerical or visual review as by-ear or unqualified audiovisual approval. User taste remains authoritative.

### Music, reproduction and delivery

Use the selected Surkin “Tiger Rhythm” recording from https://www.youtube.com/watch?v=3pPCPFJFC_s as a continuous native source 3.840–33.840 excerpt. No tempo change, source rearrangement or constructed ending; only level processing and a 100ms safety fade. The recording is not CC BY. Private review and public-distribution rights are distinct; public rights remain unverified. Credit belongs in the post, not picture. See `commercial30/MUSIC-LICENSE.md`.

Servers remain dashboard5173 and static/video5180. The V12 video link was verified HTTP200 and shared immediately after final review: http://127.0.0.1:5180/commercial30/output/my-neurips-30-v12.mp4?review=v12-final-primary . Bundled Node is documented in `commercial30/README.md`; the signed-app Node cannot load native Rollup. NumPy/Pillow are in the Mosaic builder venv. All captures use isolated state. `capture-final-products.mjs` creates genuine source views and exact card metadata. `VERSION=v12 render-cuts.mjs` reproduces the states and holds; `encode.py v12 60 --master`, `verify.py v12`, `check-type.py v12`, `timeline.py v12` and `storyboard.py v12` validate/export the actual film. The source ZIP is refreshed with final reports by `package.py` and checked for the current studio, timeline, captures and review evidence. Resume the director for meaningful revisions; do not broaden testing after checks pass without a new concern.

## GitHub Pages publication and bookmark verification

The user authorized verification, pushing the app to GitHub, and public GitHub Pages hosting for phone use on the first Sydney conference day. Only the app, public conference data, tests, workflow and repository documentation are committed; commercial/teaser production media remain local and untracked. No app behavior changes were needed.

Local verification passed 20 domain/source tests, validation of 6,530 Sydney records and 81 recommendations, strict TypeScript and the production build under /neurips2026-sydney/. An independent reviewer exercised isolated WebKit at 440×763 portrait and 838×390 landscape: search an uncurated paper, save, My Schedule, reload, open a new tab, remove, and reload again. Counts and storage updated correctly, and no horizontal overflow was observed. This represents mobile Safari behavior, not physical iPhone 18 testing. User browser choices were untouched.

Origin is https://github.com/CSProfKGD/neurips2026-sydney.git . GitHub Pages uses the Actions workflow with the actual repository subpath. Bookmark storage remains per browser and origin; localhost selections do not transfer automatically to the HTTPS site or another device. No account synchronization or offline support is claimed.

Publication completed successfully through Actions run https://github.com/CSProfKGD/neurips2026-sydney/actions/runs/47557812193 (app commit5a93d36). CI passed all20 domain/source tests and all36 browser tests, then production build and Pages deployment. The independent reviewer verified the actual HTTPS site in isolated WebKit portrait and landscape: saving an uncurated paper, My Schedule, reload, new-tab direct schedule link, removal and removal persistence all passed. Logo, JSON data, JS and CSS returned200 under the real repository subpath, with no page errors or horizontal overflow. Final app link: https://csprofkgd.github.io/neurips2026-sydney/ . The Expo-day entry link is https://csprofkgd.github.io/neurips2026-sydney/#/day/2026-12-06 . No physical iPhone hardware test is claimed. Documentation-only follow-up commits do not change deployed application assets.

## Saved search events and curation correction

The user reported that an uncurated paper bookmarked from search did not appear in the daily itinerary. It was stored correctly in My Schedule; daily views incorrectly restricted their source to editorial recommendations. Daily Itinerary now merges curated events with saved events for that day, respecting active filters. Overview includes all saved types, including posters/orals and saved events beyond its seven-suggestion preview. Removing an uncurated bookmark removes it from the daily itinerary; curated suggestions remain. Conflict and incomplete-time checks use the merged itinerary. Storage keys and IDs are unchanged.

Cross-Model Circuit Discovery (n26-148536) is now a Must see Interpretability recommendation and a Tuesday top pick. The reviewed official paper-index abstract describes sparse shared cross-layer circuits between vision models and class transfer without gradient updates, directly supporting the mechanistic interpretability rationale. Existing Sydney calendar eligibility/time/room/poster facts are retained; this is an editorial correction, not a fresh calendar verification. Recommendation count is now82. Tests cover both this curated paper and a distinct uncurated saved paper.

The user also requested itinerary-first layout and Generative modeling as a new interest. Overview now presents its chronological itinerary before Worth making time for. Generative modeling is available in the topic controls and research lens; inference for searchable records supports discovery, not editorial priority. A broader Sydney paper/abstract review is in progress and must report actual review coverage rather than claim an exhaustive personal relevance assessment.

Local revision verification: 23 domain/source tests, strict TypeScript, production subpath build and ten targeted mobile Safari portrait/landscape checks passed. Independent rendered review confirmed saved uncurated paper persistence/removal in both daily itinerary views, chronological order and Cross-Model as a Must see interpretability recommendation. The broader source/abstract audit remains in progress.

## Individual oral highlights

A dedicated Orals tab now follows Invited talks. It presents recommended individual oral papers with their own priorities, Sydney-local start times, rooms and specific abstract-based rationales; unprovided individual end times remain TBC. A native disclosure below exposes all collected oral sessions/papers, with pagination. Independent rendered desktop and mobile Safari review confirmed all17 sessions and92 individual papers across the three conference days. Tuesday Worth making time for retains Cross-Model plus the Interpretability and Multimodal oral session cards as explicitly requested.

All92 individual oral titles were screened and complete abstracts reviewed for22 talks in four directly relevant sessions: multimodal visual reasoning, interpretability,3D/video and generative modeling.20 individual talks were recommended; matching poster presentations were added where missing, preserving distinct occurrence IDs. This added35 recommendations, for117 total. Review decisions are being consolidated into the broader topic audit; no claim that every accepted abstract has been individually reviewed. Local23 domain tests, TypeScript/build and desktop/mobile Orals checks passed.

## Expanded Sydney paper audit and fresh public schedule

Current data: 6,518 public calendar entries plus11 editorial agenda highlights;6,075 posters, all17 oral sessions/92 individual orals and all6 main invited talks retained. Latest official calendar/paper-index/abstract sources were fetched at the timestamps recorded in data/curation-audit.json. There are6,302 records with authors and6,305 with abstracts;6,167 match the official index. Current metadata replaced older indexed abstracts; individual detail-page checks and authenticated workshop observations were not reverified.98 title/logistics/poster records changed, one past Expo entry was removed, and a retitled research talk retained its old ID through an explicit alias. Reports record the changes.

The audit scanned every Sydney poster title/available abstract using shared broad discovery rules and screened all92 oral titles.73 selected complete abstracts were reviewed in depth, producing167 total presentation recommendations, including97 posters and20 individual orals (86 more recommendations than the initial81, counting distinct presentation occurrences). This is not a claim that every abstract was individually read or that keyword discovery proves relevance. Remaining workshop-paper/authenticated-agenda coverage is selective. Review decisions and the complete ID/topic inventory are committed in data/curation-audit.json; reports/coverage-audit.md explains limits.

Generative modeling is a core interest and topic filter. Broad discovery rules now cover circuit/transcoder/SAE work, geometric reconstruction, world models, video, multimodal learning and generative methods; editorial priorities remain independent. New examples include Local–Global SAEs, Multimodal Model Diffing, SAE++, VLA mechanistic analysis, WorldPrism, Holo4D, Point4D and flow/diffusion foundations. The user's AVIS paper is now also a Must see recommendation based on adaptive visual-context/reasoning compute. Cross-Model remains a Must see top pick with the requested two oral-session cards retained beside it.

All matching papers in Posters opens the full program on the selected day/topic, with Poster type and no priority restriction. The coverage disclosure distinguishes broad automated discovery from reviewed priorities. Local23 domain/source tests and60 complete desktop/mobile browser cases passed; TypeScript and production subpath build passed. Independent rendered WebKit desktop/phone review passed both topics across Dec8–10, oral highlights/full disclosure, discovery routing and saved-poster persistence/removal. The final publication run and live verification are recorded after deployment.

The expanded audit and individual Orals update was published from app commit e6b1071 through successful Actions run https://github.com/CSProfKGD/neurips2026-sydney/actions/runs/47901705430 . CI passed23 domain/source tests and60 browser tests, then built and deployed successfully. Earlier attempts failed at startup with an explicit temporary GitHub internal error; a fresh dispatch resolved it without application or workflow changes. The actual HTTPS page now serves index-BWprUS6g.js.

Independent isolated mobile WebKit verification of this deployed asset passed: individual oral highlights with honest TBC end times, full Tuesday oral program, all three requested Worth cards, Generative modeling discovery with day/topic preserved and priority cleared, and an uncurated paper saved from search appearing in the first Overview itinerary section, surviving reload and My Schedule navigation, then removal. No page errors or horizontal overflow were observed in these inspected states. Existing user storage was untouched. The live Tuesday link is https://csprofkgd.github.io/neurips2026-sydney/?v=e6b1071#/day/2026-12-08 . This is representative Safari testing, not physical iPhone hardware testing.
