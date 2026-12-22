# Reharm Daily (hub)

One daily sheet for the Reharm music games (REHARM, STEPWISE, MEND, CHORD TRENCH, WALK, SUB SHEET), plus its own game WHAT'S PLAYING?, linked both ways with each game and Reharm Lab.
Vite + TypeScript, zero backend; the games share same-origin localStorage. Live at
https://itailiors.github.io/reharm-daily/ (repo `itailiors/reharm-daily`); pushes to `main` deploy via
`.github/workflows/deploy.yml`. Read `docs/HANDOFF.md` and `docs/STATUS.md` for current state.

## Commands

- `npm run dev`: dev server.
- `npm run check`: typecheck + Vitest + production build.

## Conventions

- WHAT'S PLAYING? is the one game that lives in this repo (`whats-playing/`, `src/whats-playing/`, clips from `tools/whats-playing/`).
  Append to its sound bank, never reorder it: order decides each day's puzzle.
- For every other game the hub only links to it and reads its state. Fix those games' bugs in
  those repos (`itailiors/reharm`, `mend`, `stepwise`, ChordTrench, `walk`, `subsheet`), not here, and don't edit them without Itai's go-ahead.
- A new live game must be named in the hub intro and linked both ways.
- `design/` and `brief/` hold the design source; `docs/playtests/` holds playtest reviews.

## Definition of done

- `npm run check` passes. Report the test count.
- UI change: look at it in the browser at 390x844.
