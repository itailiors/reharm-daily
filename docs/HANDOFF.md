# Handoff: Reharm Daily

## Goal
Run the Reharm Daily hub (https://itailiors.github.io/reharm-daily/) as one daily sheet for the Reharm music games (REHARM, STEPWISE, MEND, CHORD TRENCH, WALK live; launch of WALK 2026-12-04), linked both ways with each game and Reharm Lab. WALK lives in sibling repo ../Walk (its own docs/HANDOFF.md).

## Done
- Earlier: 8ee8207 hub; 7d1dc02 STEPWISE; 73083fa MEND; 8ea729e CHORD TRENCH live; 2026-11-27 blind playtest fixes (docs/playtests/2026-11-27-gemini-blind.md).
- d527643 Pages actions bumped to Node 24 majors; 7894f4d new CHORD TRENCH cover.
- 9b92bdd next-game research: docs/research/next-game.md (ranked candidates, full WALK spec, sources), docs/research/next-game-agy-brief.md, notes in research_notes/.
- 7057d10 walk-design dev server entry in .claude/launch.json.
- 0c0c02d WALK live on the hub: games.ts entry (id walk, 👣, Silent OK, epoch 2026-12-04, 4 labLinks), assets/covers/walk.svg, `walk:` in the storage listener (main.ts).
- WALK itself (../Walk): playable UI, audio, daily:v1:walk record, live at https://itailiors.github.io/walk/.

## In progress
- Nothing open in this repo for WALK. Games' "next up" cards link to the hub / Lab, not to a specific game, so no per-game edit was needed.

## Next 3 steps
1. Phone smoke test on the live sites: play the games, check hub stamps + Copy (clipboard success path never verified on a real device).
2. REHARM's melody bank is now 66 (33 → 66, itailiors/reharm PR #8, deployed 2026-12-01; selector `bankIndexFor` in reharm src/puzzles/index.ts). It repeats ~2027-01-30: grow it again before then (work goes in itailiors/reharm).
3. Open every Reharm Lab `?move=<slug>&from=reharm-daily` link for WALK's 4 slugs by hand (tritone-sub, diminished-pivot, backdoor-dominant, secondary-ii-v), and decide TAVDLE's slot.

## Decisions and why
- Product name "Reharm Daily", path /reharm-daily/, Direction A ("The Daily Sheet").
- design/tokens.css is imported directly by the app, so it stays the single source of truth.
- Hub streak counts days with >= 1 live daily done; Clean Sheet is a separate lifetime count; Lab practice never counts.
- Extra hub key daily:v1:hub:seen so a game is stamped Done only once per day.
- HubStreak.since set on reset so back-fill from REHARM history doesn't undo a reset.
- GoatCounter uses the Reharm Lab endpoint (reharm-lab.goatcounter.com), loaded at idle, only on *.github.io.
- Planned games launch by flipping status to 'live' and setting url in src/data/games.ts.
- Games don't count the whole sheet, so their strip says "Daily sheet" rather than a fraction.
- Next game = WALK (walking-bass logic puzzle; approach notes as implied tritone subs / °7s). It beat FITS and SLASH, which work better as REHARM/STEPWISE modes.
- Visual workflow for new games: agy (run by Itai in the agy app) builds design/ + public/assets/ from a prompt in the game's docs/AGY_PROMPT.md; Claude builds the logic on its HANDOFF_FOR_LOGIC.md.

## Gotchas
- daily:v1:reharm (native record) beats the adapter only when its dateKey is today's local date.
- The preview pane captures screenshots mid-animation; check computed styles before trusting what you see.
- Contrast audits right after a theme switch give false failures while transitions run; wait ~1s.
- Reharm Lab already used a `move` URL param before the bridge; keep it working. Its handling of WALK's slugs is unverified.
- Blind Gemini playtests need timeout_s ~1500 and "play once, max ~400 words" in the prompt.
- STEPWISE dev builds accept ?date=YYYY-MM-DD to load another day's puzzle.
- agy run through the bridge was stopped by Itai: he prefers running agy in its own app, so hand him the prompt file instead.
- Hub docs/research and research_notes/ are the deep-research output; reports/ is not used.
