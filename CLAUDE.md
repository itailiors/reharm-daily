# Reharm Daily (hub)

One daily sheet for the Reharm music games (REHARM, STEPWISE, MEND, CHORD TRENCH, WALK, SUB SHEET), linked both ways with each game and Reharm Lab.
Vite + TypeScript, zero backend; the games share same-origin localStorage. Live at
https://itailiors.github.io/reharm-daily/ (repo `itailiors/reharm-daily`); pushes to `main` deploy via
`.github/workflows/deploy.yml`. Read `docs/HANDOFF.md` and `docs/STATUS.md` for current state.

## Commands

- `npm run dev`: dev server.
- `npm run check`: typecheck + Vitest + production build.

## Conventions

- The hub only links to and reads state from the games. Fix game bugs in
  those repos (`itailiors/reharm`, `mend`, `stepwise`, ChordTrench, `walk`, `subsheet`), not here, and don't edit them without Itai's go-ahead.
- A new live game must be named in the hub intro and linked both ways.
- `design/` and `brief/` hold the design source; `docs/playtests/` holds playtest reviews.

## Definition of done

- `npm run check` passes. Report the test count.
- UI change: look at it in the browser at 390x844.
