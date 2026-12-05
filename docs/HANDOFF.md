# Handoff: Reharm Daily

## Goal
Run the Reharm Daily hub (https://itailiors.github.io/reharm-daily/) as one daily sheet for the Reharm music games (REHARM, STEPWISE, MEND, CHORD TRENCH, WALK live), linked both ways with each game and Reharm Lab. WALK lives in sibling repo ../Walk.

## Done
- Earlier work (hub, STEPWISE, MEND, CHORD TRENCH, WALK live, playtest fixes, next-game research): see git log.
- 2026-12-05 v2 "light touch" redesign so the hub stops looking AI-made (this branch; see PRODUCT.md, DESIGN.md, docs/design-v2/ for before/after and mocks). Kept the layout, cream/cobalt/red-pen palette and stamp. Changed: Schibsted Grotesk replaces Kalam/Jakarta/JetBrains Mono, live-text wordmark, redrawn favicon, apple-touch icon and og-image, no paper texture or blurred shadows or confetti, sentence-case copy.
- npm run check: 54 tests pass, build OK.

## In progress
- Nothing open in this repo.

## Next 3 steps
1. Phone smoke test on the live sites (390 wide, real device): hub stamps, Copy share card, new font rendering. Clipboard success path never verified.
2. REHARM's melody bank (66) repeats ~2027-01-30: grow it again before then (work goes in itailiors/reharm).
3. Open every Reharm Lab `?move=<slug>&from=reharm-daily` link for WALK's 4 slugs by hand, and decide TAVDLE's slot. Optionally restyle bridge strip copy in each game to sentence case when they next ship.

## Decisions and why
- Palette stays cream/cobalt (Itai preferred it over a distinct highlighter palette); it overlaps Reharm Lab and The Woodshed, so the hub differs by type, wordmark and copy only.
- Bridge strip: hub does not own the family look; each game skins it via 8 --bridge-* variables.
- design/tokens.css is imported by the app: single source of truth. --font-mono is an alias of the grotesk.
- Share text (src/lib/share.ts) and the " · " scoreLabel split were left alone: they are a data contract with the games, with tests.
- Hub streak counts days with at least 1 live daily done; Clean Sheet is a separate lifetime count; Lab practice never counts.
- Planned games launch by flipping status to 'live' and setting url in src/data/games.ts.

## Gotchas
- Schibsted Grotesk tabular figures space out punctuation: tabular-nums is applied only to number elements, not body.
- design/tokens.json, brand-bible.md, ux-spec.md, motion-spec.md and design/preview/ still describe v1.
- coming-soon-stamp.svg and the icon sprite are unchanged (still v1 art).
- daily:v1:reharm beats the adapter only when its dateKey is today's local date.
- Preview pane screenshots can catch animations mid-flight; contrast audits right after a theme switch give false failures.
- STEPWISE dev builds accept ?date=YYYY-MM-DD. Blind Gemini playtests need timeout_s ~1500.
- agy: Itai runs it in its own app; hand him the prompt file.
