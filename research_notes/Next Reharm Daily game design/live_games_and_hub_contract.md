# Live games and hub contract (Reharm Daily): inventory for designing a fifth daily game

Source = local repo files only. Root paths: HUB = C:\Users\itail\Documents\claude-projects\IO_GAMES\ReharmLab-Dailys ; REHARM = ...\IO_GAMES\Reharm ; STEPWISE = ...\IO_GAMES\StepWise ; MEND = ...\IO_GAMES\Mend ; TRENCH = ...\IO_GAMES\ChordTrench (siblings found by directory listing; .claude/launch.json lines 10-27 lists Mend, Reharm, StepWise only, not ChordTrench). "path:line" below is relative to the named root. Inference is always labelled "Inference".

## 1. Per-game inventory (REHARM, STEPWISE, MEND, CHORD TRENCH)

### Takeaway
The four live games are four different interaction shapes: open-ended chord picking (REHARM), turn-based voice-leading golf (STEPWISE), ear-based bug repair (MEND), real-time chord playing arcade (CHORD TRENCH). Skills covered: reharmonization/rarity, voice leading, ear diagnosis of melody/chord/bass/cadence, chord-symbol-to-keyboard recall. All four seed the day from the local calendar date.

### Cited Findings

#### REHARM (hub id `reharm`)
- Pitch, archetype, est. 3 min: "Four bars. One melody. Pick the chords; rarer harmony scores higher." Archetype "Open-ended reharmonization"; muted "partly" — HUB src/data/games.ts:20-46.
- Interaction: hear 4-bar melody, one bar locked as anchor; drop chords into 3 open bars via 2-tap palette (root then quality) or piano; "Lock Mix" — HUB games.ts:34-38; REHARM src/share/daily.ts:55-56 (OPEN_BARS = 3); REHARM src/ui/app.ts:442-443 (canLock requires every bar locked/legal, i.e. no clash).
- Win/lose: no fail state; any legal progression passes, rarer scores higher; clash (illegal vs melody) blocks locking and shows fix chips — REHARM docs/HANDOFF.md:36-37 (rarity = tier base of best functional device + 3 per extra device kind (cap 6) + chain bonus − penalties (−6 unexplained chromatic, −3 unresolved dominant)); percentile is a fixed curve with no backend (docs/HANDOFF.md:38). Score 0-100 + percentile label + spice tier (radio-safe / jazz-standard / modal-interchange / deep-reharm) + badges (tritone-sub, backdoor-dominant, modal-borrow, chromatic-mediant) — REHARM src/share/daily.ts:40-53; src/theory/scorer.ts.
- Daily generation: BANK, not procedural. 33 hand-written melodies in src/puzzles/bank.json (REHARM docs/HANDOFF.md:12); `bankIndexFor(puzzleNumber)` plays every melody once per cycle in a seeded permutation (mulberry32(0x5eed + cycle*7919)), no repeat across cycle boundary — REHARM src/puzzles/index.ts:100-124. Epoch 2026-11-25 = #1 (index.ts:20). Local date: `puzzleNumberForDate` uses local Y/M/D (index.ts:133-136). Same bank scales: a new puzzle needs authored data.
- Hub record: `daily:v1:reharm`; REHARM src/share/daily.ts:10,22-38. Done record: score = total, scoreLabel `"91/100 · <percentile>"`, tierIcon one of ● ◆ ◐ ▲, labMove from badge — daily.ts:85-98. In-progress: `"N/3 bars"` — daily.ts:101-106. Own keys `reharm:v1:history|draft|settings|meta` (REHARM src/share/storage.ts:41; HUB src/lib/reharmAdapter.ts:17-21).
- Share text (one-line hub row): `🎛️ REHARM: 91/100 · ▲ Top 4%...` — REHARM src/share/daily.ts:95. Game's own card (multi-line): `🎛️ REHARM #N — 91/100 (pct)` / `Bar 1 🔒 | Bar 2 ✨ | ...` / `Badges: ...` / `Bassline Flow: 🧈 Smooth (x st avg)` / `▶ Hear my mix: https://.../reharm/#N:<encoded mix>` — REHARM src/share/card.ts:5-56. The URL hash encodes the whole solution so the receiver can hear a friend's mix (REHARM docs/HANDOFF.md:19-25).
- Audio: Tone.js, recorded Rhodes samples plus FM fallback, lead, soft sine bass, lo-fi drums, chord swaps quantised to the next barline, visual-only clock when muted — REHARM src/audio/engine.ts:1-9; docs/HANDOFF.md:36-52.
- Hints: per-bar consonant hints (safe roots/qualities, safe notes) computed from the melody — REHARM src/puzzles/index.ts:66-67, src/ui/app.ts:815-818,880; style presets (Outside-in, Bach) are sound-only and do not change score — app.ts:364.
- First run: How-to modal auto-opens once (`meta.seenHowTo`) — REHARM src/ui/app.ts:217-220.
- Learn move: from badges (priority tritone-sub, backdoor-dominant, modal-interchange, chromatic-mediant) — REHARM src/share/daily.ts:48-53, HUB src/lib/reharmAdapter.ts:40-45.
- Playtest (HUB docs/playtests/2026-11-27-gemini-blind.md:25-30): 7.5/10; "−12 unresolved" docked without naming bar; Db + 7 silently became Db7#11; locked-state layout clipped at 844px; piano roll had no note names; style presets unexplained; share link lacked https. All fixed (HUB docs/HANDOFF.md:12).

#### STEPWISE (`stepwise`)
- Pitch: "Morph one chord into another, one voice and one step at a time. Beat Par." Archetype "Voice-leading ladder", 2 min, "Silent OK" — HUB games.ts:70-91. README: "slide one voice ±1/±2 semitones per move to morph the Start chord into the Target chord. Every step must be a real chord. Beat Par." — STEPWISE README.md:3.
- Skill: voice leading / chord-space navigation (triads, and 4-voice 7ths on Sundays). Interaction: pick one voice, move ±1 or ±2 semitones on a 12-note track; undo available — STEPWISE src/state/scoring.ts:14-20 (undos tracked), src/engine/graph.ts.
- Win/lose: golf rank. Solved within par+3 moves; more = "out of moves". Eagle (< par), Par Pure (= par, 0 undos), Par, Solved (<= par+3), Out of Moves — STEPWISE src/state/scoring.ts:14-36. maxMoves = par + 3 (src/engine/daily.ts:204). Hub card: `"3 moves (Par)"` / `"Out of moves"` (a failed day still counts as status done) — STEPWISE src/state/daily.ts:87-97.
- Daily generation: PROCEDURAL + SOLVER. mulberry32(hashString(`stepwise:${date}`)) with FNV-1a plus murmur3 finaliser; random start/target chords; Dijkstra solver `(chordMask, checkpointVisited)` computes par; rejects if par outside bounds (std 3-5, half-steps 4-6) or shared notes > 1 — STEPWISE src/engine/daily.ts:22-38,167-209, src/engine/solver.ts (README.md:18). Weekly twist cadence by weekday: Mon/Tue standard, Wed/Thu Lava Note (one pitch class blocked), Fri Checkpoint (must pass through a diminished triad), Sat Half-Steps Only, Sun 4-Voice 7ths — engine/daily.ts:57-72. Epoch 2026-11-26 = #1 (daily.ts:8). The function `todayUtc` actually returns the LOCAL date (engine/daily.ts:216-221) despite its name.
- Storage: `stepwise:puzzle:<date>`, `stepwise:stats`, `stepwise:prefs` — STEPWISE src/state/storage.ts:53,89,169. Hub key `daily:v1:stepwise` — src/state/daily.ts:11.
- Share text (hub row): `🪜 STEPWISE: 3 moves (PAR)` or `🪜 STEPWISE: ✗ out of moves` — state/daily.ts:98-107. Own card (spoiler-light emoji grid):
  ```
  🪜 STEPWISE #2 (Standard)
  C ──▶ G | Par 3
  🟩⬜⬜  (+2)   (one row per move; 💎 for checkpoint step)
  Score: 3 moves · 5 semitones (⛳ PAR · 0 undos)
  https://itailiors.github.io/stepwise/
  ```
  STEPWISE src/state/scoring.ts:102-130.
- Audio: custom Web Audio FM electric piano, 4 pre-allocated voices, silent-first, iOS audioSession workaround — STEPWISE src/audio/synth.ts:1-16. Game is fully playable muted (HUB games.ts:79-81).
- Hints: none as a feature found; rule banner explains the day's twist and opens before the first move (HUB docs/HANDOFF.md:13). Instead of hints, undo.
- First run: How-to modal via "?" button (App.tsx:373,562); I did not confirm an auto-open on first visit (gap).
- Learn move: `diminished-pivot` only when Friday checkpoint cleared — state/daily.ts:50,59-62.
- Playtest (7.5/10; playtests md:18-23): player not told every step must be a recognised chord; Checkpoint pill not obviously tappable; D#/G# spelling instead of Eb/Ab; share had no URL or countdown; mobile ladder pushed controls below fold. Fixed per HUB docs/HANDOFF.md:13.
- Tech: React 19.3.1 + Vite (the ONLY non-vanilla game) — STEPWISE package.json:20-30.

#### MEND (`mend`)
- Pitch: "Today's groove has four bugs. Find them, fix them, hear it click." Archetype "Ear + harmony repair", 4 min, "Sound on" — HUB games.ts:112-133. Handoff: "a 4-bar Tone.js groove arrives with 4 sabotaged layers (melody, chords, bass, cadence); the player repairs each by ear" — MEND docs/HANDOFF.md:3.
- Interaction: sequential accordion of 4 stages (state machine LOCKED_AUDIO_GATE → STAGE_ACTIVE(0..3) → optional theory bonus → VICTORY) — MEND src/game/state.ts:1-6. Stage controls: melody nudge ±1 semitone inside ±2 window (state.ts:74), chord root step plus quality picker (84-93), bass nudge/chip (96-110), cadence picks among candidate chords (112-119); then "Check Fix" (state.ts:139).
- Rules (zero ambiguity; exactly one accepted state per stage, proven for 365 days by tests/puzzle.test.ts): S1 note must be a chord tone in ±2 window; S2 chord root = bar's bass, in key, contains melody notes; S3 bass = chord root; S4 one candidate per mood — MEND src/core/validator.ts:1-11, docs/HANDOFF.md:20.
- Failure mode: no lose state; unlimited tries; score = total "taps" (checks), par 4; stamps: Golden Ears (4 clean fixes with note names never shown), Chief Surgeon (4 taps), Theory Ace (4/4 optional theory cards), Track Restored — MEND src/game/state.ts:180-203. Optional theory bonus card per layer.
- Daily generation: PROCEDURAL composer + sabotage engine (src/core/composer.ts, puzzle.ts, validator.ts); seedFor = hashString(`MEND|${date}`) — MEND src/core/daily.ts:41-43; generator re-rolls until each stage has exactly one accepted state (docs/HANDOFF.md:20). Epoch 2026-10-07 = #1 (core/daily.ts:5; so MEND #51 = 2026-11-26). Local date via localDateIso (daily.ts:16-21). `?day=YYYY-MM-DD` previews on dev only (docs/HANDOFF.md:29).
- Storage: `mend:v1` (progress, streaks, settings incl. `seenHelp`) — MEND src/game/storage.ts:42,13,47. Hub key `daily:v1:mend` — src/game/daily.ts:13.
- Hub record: score = totalTaps; scoreLabel `"${taps} taps · ${aces}⭐"`; tierIcon stamp emoji (👂🩺⭐✅); shareText `🩺 MEND: ${taps} taps · ${aces}/4 ⭐`; labMove Lydian #4 when cadence mood is lydian; progress `"N/4 layers"` — MEND src/game/daily.ts:52-57,100-119. Hub record says "taps" while own card says "Checks" (HUB docs/HANDOFF.md:22 lists as leftover).
- Own share card (src/game/share.ts:11-25):
  ```
  🩺 MEND #52 — Track Restored!
  🎵 Melody   🟢 (1 try)  ⭐ <tag>
  🎹 Chords   🟡 (2 tries)
  🎸 Bass ...
  ✨ Cadence ...
  Checks: 5 (par 4) | Theory Aces: 2/4 ⭐
  https://itailiors.github.io/mend/
  ```
- Audio: Tone.js 15.1.22; Rhodes samples (FluidR3 via gleitz, CC BY 3.0) with FM fallback, FM bell lead, soft triangle bass, lo-fi drums; one '16n' Transport callback, A/B Before/After swaps latch on next beat — MEND src/audio/engine.ts:1-14, src/audio/samples.ts:1-5; package.json:20-23. The game is audio-first; muted mode not supported ("Sound on").
- Audio gate: starts in LOCKED_AUDIO_GATE (state.ts:5). First run: help overlay via `settings.seenHelp` (src/ui/app.ts:660-661).
- Hints: wrong-answer toasts per layer (src/ui/app.ts:220-226); note-name labels togglable (`noteLabels`); theory card is optional.
- Learn move: lydian-sharp4 — MEND src/game/daily.ts:59,78-85.
- Playtest (6.5/10, lowest; playtests md:32-38): too easy (bass chip "Root (B1)" and cadence text gave answer); see-through Theory Diagnosis overlay; playhead and toasts drew over modals; editing Chords collapsed Melody; share card lacked URL; "taps" wording. Fixed in MEND 9b0785b (HUB docs/HANDOFF.md:11) except "taps" wording and toast position:absolute (HANDOFF.md:22).
- HUB catalog mismatch: games.ts:122 scoreUnit says "Bugs fixed / listens used"; actual record is taps + aces; howToPlay line 3 says "Fewer listens and taps" (games.ts:128). Inference: stale copy.

#### CHORD TRENCH (`chord-trench`)
- Pitch: "Chord bulkheads sink toward you. Play each one before it hits the threshold." Archetype "Real-time chord reading", 5 min, "Muted OK (Partly)"; scoreUnit "Depth in metres (max 8,750m) + rank"; epoch 2026-11-27 — HUB games.ts:48-68. Description: "Real-time harmonic arcade descent... Vite + vanilla TypeScript, no runtime deps" — TRENCH CLAUDE.md:3.
- Skill: chord-symbol → keys recall, voicings (triads first, then 7ths/9ths, inversions, rootless voicings by depth). Interaction: play the shown chord on an on-screen touch piano, QWERTY (Reharm Lab layout, TRENCH CLAUDE.md:16) or Web MIDI — TRENCH docs/HANDOFF.md:4,31-33.
- Modes: Endless, Daily Trench, Warmup Lab (practice, no damage, hints) — TRENCH docs/HANDOFF.md:4, src/game/session.ts:10,68-75.
- Win/lose: 50 gates, 175 m per gate (max 8,750 m) — TRENCH src/game/daily.ts:14-15. Hull = 4; a gate crossing the threshold unsolved is a miss and costs 1 hull with 1.2 s invulnerability; run ends at hull 0 or after gate 50 — src/game/scoring.ts:6-8,121-134; session.ts:248. PERFECT = clean breach while gate still in top half (PERFECT_WINDOW 0.5); combo multiplier ×1/2/4/8/12 at streaks 0/4/8/14/22; Harmonic Bloom fever 8 s doubles score — scoring.ts:10-23,77-118. Ranks C/B/A/S/HD by max depth AND accuracy (HD = 7,000 m + 90%) — scoring.ts:169-175. Hadal Floor = 7,000 m (hub how-to, games.ts:61-65).
- Daily generation: SEEDED PROCEDURAL stream. dailySeed = hashString(`chord-trench:daily:${dateKey}`) (FNV-1a) fed to mulberry32; depth-tiered chord generator (tier pools twilight maj/min; midnight +dim/aug/sus/7/maj7/m7; abyssal +m7b5/dim7/9; hadal +7#9/7b9/maj9/m9) — TRENCH src/game/daily.ts:29-31, src/game/rng.ts:3-21, src/theory/generator.ts:6-12, src/theory/chords.ts:8,43-60. Every player gets identical sequence (docs/HANDOFF.md:31). Daily #1 = 2026-11-27, local date key (daily.ts:10-27).
- Storage: `chord-trench:v1:settings|endless|daily` (src/game/persistence.ts:46-50); daily log is `Record<dateKey, DailyResult>`; only the FIRST finished daily of a day is official (persistence.ts:114-120; hubRecord.ts:94-96). Hub key `daily:v1:chord-trench` — src/game/hubRecord.ts:10.
- Hub record: score = depth (metres), scoreLabel `"1,750m · Rank B"`, tierIcon by rank 🌋 💎 🔷 🔹 ▫️, shareText `🌊 CHORD TRENCH: 1,750m · Rank B[ · Floor reached]`, in-progress label "Diving…", labMove always null — hubRecord.ts:35,61-92. Streak computed from the game's own daily log (hubRecord.ts:50-59).
- Own share card (src/game/daily.ts:79-90):
  ```
  CHORD TRENCH · DAILY #N
  🟩🟩🟦🟦🟥⬛⬛⬛⬛⬛   (one block per 5 gates; stratum colour, 🟥 if any miss, ⬛ not reached)
  1,750m · RANK B
  35/50 gates breached · 84.1% accuracy · Peak ×4
  <url>
  ```
- Audio: pure Web Audio synth, no audio files; 3 patches (rhodes/bell/pad), SFX, voices → dry+reverb send → master → compressor → analyser — TRENCH src/audio/AudioEngine.ts:1-3; src/game/persistence.ts:5. Chord readout/keycaps work muted; Ear-Only mode needs sound (HUB games.ts:59).
- Hints: setting `hints` (note highlights), `keycaps`, `earOnly`, `strictness` (Any Inversion default vs Exact) — persistence.ts:7-30; ChordTrench docs/HANDOFF.md:31-33.
- First run: animated How-to demo SVG (docs/HANDOFF.md:12); Warmup Lab is the practice mode.
- Learn move: none (labMove null; hub card has no labLinks for chord-trench — HUB games.ts:47-68).
- Playtest: NOT covered by the 2026-11-27 Gemini blind playtest (it covered hub + REHARM, STEPWISE, MEND only: playtests md:3-10). CHORD TRENCH went live after (git 8ea729e). Open items: untested on real phone/MIDI/difficulty tuning; hub cover art still shows the old "six rounds" concept — TRENCH docs/HANDOFF.md:19-26.
- Difficulty design note: real-time, twitch/motor skill, with a fail state (hull); it is the only live game with fail-by-timeout.

### Inferences
- Coverage matrix: REHARM = creative/open scoring; STEPWISE = deterministic puzzle with par; MEND = ear + validation of one right answer; TRENCH = real-time performance. No live game is (a) rhythm/timing-by-ear, (b) interval or melody recall/dictation, (c) grouping/classification (QUARTET claims it), (d) pure deduction (TAVDLE claims it), (e) reading notation/staff, (f) harmony analysis by Roman numeral/function.
- Three of four use a procedural, deterministic generator (STEPWISE, MEND, TRENCH) with `hashString` + `mulberry32` duplicated in each repo (identical code, copied); REHARM uses an authored bank.
- Two skills are heavily overlapped on "chord quality knowledge": TRENCH (symbols), STEPWISE (recognising valid triads/7ths), MEND (chord choice) and REHARM (chord picking). A fifth game that is "name/pick the chord" would overlap.

### Gaps
- Did not read full UI code of any game; hint behaviour of STEPWISE and first-run of STEPWISE/TRENCH not fully verified.
- No data on actual player completion times or difficulty; no analytics read.
- Reharm Lab (the app behind "Learn move") source is not in the IO_GAMES folder; located only as a URL (https://itailiors.github.io/reharm-lab/). Directories ./claude-projects/_lab/clones/ReharmLab-Dailys and App-Marketing-HQ/brand/reharm-lab exist but are not the Lab app; not inspected.

## 2. Planned / unlaunched games in src/data/games.ts

### Takeaway
Three planned games (QUARTET, BARLINE, TAVDLE) plus one Lab practice entry ("Make the Changes", status `lab`, never a daily). A new fifth game must not duplicate: grouping-by-ear, odd-meter rhythm tapping, or note/melody deduction.

### Cited Findings
- QUARTET (`planned`): "Sixteen sounds, four hidden groups. Hear the connections." Archetype "Grouping by ear", 4 min, "Audio first"; scoreUnit "Mistakes left (0–4)"; tap 16 tiles to hear chord/interval/rhythm; submit 4 groups of 4; "Pure Ear" stamp — HUB src/data/games.ts:92-110.
- BARLINE (`planned`): "Feel the downbeat. Tap Beat 1, then slice the odd meter." Archetype "Rhythm / meter", 2 min, partly muted; scoreUnit "Timing accuracy"; riffs grow from 3/4 to 7/8; tap Beat 1 for 3 bars; slice subdivision ring (e.g. 2+2+3) — games.ts:134-152. Example record `"±11ms pocket"` in HUB design/data-contract.md:74-92.
- TAVDLE (`planned`): "A daily note-and-melody deduction puzzle. Rules are on the workbench." Archetype "Melody deduction", 2 min; muted/score "TBD"; rules "still in design" — games.ts:153-171. A folder IO_GAMES\Tavdle exists (listing printed nothing, appears empty; did not verify). A research file `IO_GAMES\music-theory-dle-research.md` holds six -dle concepts (§1 "Concept 2" is REHARM; header lines 1-40 read only; the other concepts were NOT read — gap).
- "Make the Changes" (`lab`): "Hear and play root movements and functions." Opens Reharm Lab `?mode=changes&from=reharm-daily`; practice, never counts for streak — games.ts:172-191.
- Planned games launch by flipping status to 'live' and setting url — HUB docs/HANDOFF.md:32. Bell/waitlist stored under `daily:v1:hub:waitlist` — HUB design/data-contract.md:102.
- HUB product-notes example of a full 7-game sheet lists: REHARM, CHORD TRENCH, STEPWISE, QUARTET, MEND, BARLINE, TAVDLE — design/product-notes.md Example C (lines ~60-72 of the 3rd section).

### Inferences
- "Roster slots" 5th-7th are already claimed by QUARTET, BARLINE, TAVDLE; the new fifth game either replaces one of them or must be a distinct 8th concept (hub text hardcodes "1-7 games": product-notes.md §1.3, bridge-spec lab pill counter "1..7").
- Overlap risk: a rhythm game collides with BARLINE; ear-classification with QUARTET; any single-answer guessing with TAVDLE; chord-tone playing with TRENCH.

### Gaps
- TAVDLE rules not available anywhere read.

## 3. Hub integration contract (what a new game must satisfy)

### Takeaway
No SDK: the contract is one localStorage JSON record `daily:v1:<gameId>` on the shared origin https://itailiors.github.io, plus a catalog entry in the hub's src/data/games.ts, plus optional bridge strip/next card/lab chip copied into the game. The hub re-reads storage on focus, storage event, pageshow, visibilitychange.

### Cited Findings
- Shared origin / zero backend: HUB design/data-contract.md:3. Hub URL https://itailiors.github.io/reharm-daily/ and Lab URL — HUB src/data/games.ts:11-12.
- Record shape (HUB src/types.ts:45-61, design/data-contract.md:13-29): `v:1`, `gameId`, `dateKey` (local YYYY-MM-DD), `puzzleNo`, `status` ('new'|'in_progress'|'done'), `score` (number|null), `scoreLabel` (string, required), optional `tierIcon`, `streak` (game's own consecutive-day), `bestScore`, `playedCount`, `progressLabel`, `shareText` (single line), `labMove {slug,label}|null`, `updatedAt` (epoch ms). Target size < 2 KB (data-contract.md:9).
- Validation: hub drops a record unless v === 1, gameId matches, dateKey valid, status valid — HUB src/lib/records.ts:22-46. A corrupt record isolates to "new today" for that game.
- Key naming: `daily:v1:<gameId>` with gameId == catalog id (HUB src/lib/records.ts:5). Hub keys: `daily:v1:hub:prefs`, `daily:v1:hub:streak` (src/lib/streak.ts:10), `daily:v1:hub:waitlist`, `daily:v1:hub:seen` (HUB docs/HANDOFF.md:30); hub storage listener also watches prefixes `daily:v1:`, `reharm:v1:`, `stepwise:`, `mend:` (src/main.ts:522). Inference: a new game's own keys should use its own prefix and a new prefix needs adding at src/main.ts:522 only if the hub should react to it; the `daily:v1:` record already triggers a refresh. Catalog also carries `storagePrefix` (types.ts:33; games.ts:39,66,88,130) — not seen used by the hub logic I read (gap).
- Stale-day rule: a record whose dateKey != today shows as 'new'; its streak survives only if done yesterday; bestScore/playedCount kept — HUB src/lib/records.ts:53-67.
- Done detection: `record.status === 'done'` today — HUB src/lib/board.ts:66-68. A failed run may still be `done` (STEPWISE "Out of moves" is done, score null — STEPWISE src/state/daily.ts:89-97).
- "seen"/Done stamp: hub keeps ledger `{dateKey, done[], clean}` under SEEN_KEY (`daily:v1:hub:seen`); `newlyDone` = done ids not yet in ledger -> plays red-pen stamp animation and `stamp` sound; `newlyClean` -> celebration + `clean` cue — HUB src/lib/board.ts:81-88, src/main.ts:140-156.
- Hub streak: consecutive local days with >= 1 live daily done; updated idempotently each refresh; back-fills from game history (REHARM history, plus any `daily:v1:*` record with status done and an earlier dateKey); never lowers a day's tally; keeps 400 days; `since` set on "Reset Hub History" — HUB src/lib/streak.ts:1-128, src/lib/board.ts:70-79, product-notes.md §2.
- Clean Sheet: lifetime count of days where played === total live games; one is awarded when a day first flips clean; total counts live games only, so adding a 5th live game raises the Clean Sheet bar — HUB src/lib/streak.ts:89-111, src/lib/board.ts:66-68. Lab practice never counts (streak.ts:3-5).
- Per-game streak is the game's own `streak` field (HUB design/product-notes.md §2 table).
- Combined share: `🎹 Reharm Daily · #<hubNo> (<played>/<total>[ ✓ CLEAN SHEET])`, then each DONE game's own `shareText` (fallback `"<emoji> NAME: <scoreLabel>"`), `🔥 Streak: Nd[ · K left on today's sheet]`, `Play today: <hub url>`. Compact: `🎹 Reharm Daily #N — 3/4 played (REHARM 91 · STEPWISE 3 · ...) · 🔥 5d · itailiors.github.io/reharm-daily/` — HUB src/lib/share.ts:19-70. compactScore takes the first token of scoreLabel before " · " (share.ts:28-34) — so put the headline number FIRST in scoreLabel. Hub row uses catalog `shareEmoji` only in the fallback (types.ts:21; games.ts:26,53,75,114: 🎛️ 🌊 🪜 🩺; planned: 🎼 🥁 🎵).
- Hub puzzle numbering: hub epoch 2026-11-25 (games.ts:195); each game may carry its own `epoch` (REHARM's own 2026-11-25, STEPWISE 11-26, MEND 10-07, TRENCH 11-27) so "#N" in hub matches the game — HUB types.ts:34, src/lib/board.ts:43-50, src/lib/dates.ts:42-55.
- Local-midnight rollover: `getLocalDateKey` = local Y-M-D (HUB src/lib/dates.ts:5-10); hub counts down to local midnight; each game re-implements the same function (e.g. TRENCH src/game/daily.ts:17-22; MEND src/game/daily.ts:61-66; STEPWISE engine/daily.ts:216-221). Seeds are derived from the date string, not from UTC.
- Record write policy shared by games ("shouldReplace"): done always overwrites (REHARM/STEPWISE/MEND: `if next.status === 'done' return true`; TRENCH never overwrites an already done day); a done day never regresses to in_progress/new; progress with 0 moves writes 'new' — REHARM src/share/daily.ts:112-118; STEPWISE src/state/daily.ts:128-134; MEND src/game/daily.ts:125-131; TRENCH src/game/hubRecord.ts:95-96. Writes are try/catch guarded (private mode).
- Bridge strip ("Daily sheet" / "<GAME> done"): `.daily-bridge-bar` is a 38 px strip above the header with `← Reharm Daily` link and a mini ritual `.daily-ritual-mini` — HUB design/bridge-spec.md:59-76. Games show "Daily sheet" while playing and "<GAME> done" when finished (the game cannot know the whole sheet) — MEND src/ui/app.ts:469-471; TRENCH src/ui/App.ts:215; HUB docs/HANDOFF.md:14,34. Skin contract is 8 `--bridge-*` CSS variables (bg, surface, elevated, border, text, muted, accent, accent-ink) plus `--bridge-font`, `--bridge-mono` — bridge-spec.md:43-57. Component B, `.daily-next-card` "Up Next on Today's Sheet": reads `daily:v1:*` for first unplayed live game; when none left shows "Share Combined Card" -> `<hub>/?open=share` — bridge-spec.md:77-90; constants `DAILY_SHARE_URL = HUB_URL + '?open=share'` in each game (e.g. MEND src/game/daily.ts:15). Inference: the bridge code is copy-pasted per game (HTML + CSS in each repo, e.g. MEND src/styles/app.css:1632-1662), not a shared package; the next-card selection list (which game follows which) is probably hard coded per game, so adding a 5th game likely needs edits in every game repo's next-card logic (not verified).
- Lab chip / "Learn move": hub URL `https://itailiors.github.io/reharm-lab/?move=<slug>&from=reharm-daily` — HUB src/data/games.ts:14-17; games use `?move=<slug>&from=<gameid>` (MEND src/game/daily.ts:83-85). Canonical slugs: tritone-sub, backdoor-dominant, modal-interchange, chromatic-mediant, secondary-ii-v, upper-structure, diminished-pivot, lydian-sharp4 — HUB design/bridge-spec.md:112. Others: `?mode=changes&from=reharm-daily` opens Changes practice. Per-record `labMove` shows a chip "Learn <label> / Practice this move in Reharm Lab" in the detail sheet — HUB src/ui/sheets.ts:53-55; completed card shows a "Learn move" button that opens the same detail sheet (render.ts:175-177). Static `labLinks` in the catalog give links for games before play (games.ts:40-45,90,132). Lab itself already used `move` before the bridge; keep working (HUB docs/HANDOFF.md:41). Lab's source was not found locally (gap); `move` handling inside the Lab is unverified.
- Catalog entry fields required (HUB src/types.ts:13-37): id, name, status, url, cover (16:9 SVG in assets/covers/<id>.svg imported with ?url in games.ts:2-9), shareEmoji, pitch, archetype, estMinutes, mutedFriendly (yes/partly/no/tbd) + label + note, scoreUnit, howToPlay (exactly 3 strings), storagePrefix, optional epoch, labLinks. Launch = set `status: 'live'` and `url` (HUB docs/HANDOFF.md:32).
- Hub shows stats from lifetime fields; REHARM badge shelf comes from REHARM history only (src/lib/board.ts:70-71,102).
- Hub-level preference sync: hub seeds `mutedDefault` once from `reharm:v1:settings.isMuted` (src/main.ts:30-31); other games do not read hub prefs (inference; not verified).
- Analytics: GoatCounter `https://reharm-lab.goatcounter.com/count`, loaded at idle, only on production *.github.io — HUB src/main.ts:468-479; STATUS.md:9 notes no data checked.
- Hub events emitted on window: `daily:launch-game`, `daily:stamp-done`, `daily:state-change`, `daily:share-copy`, `daily:bell-toggle` — HUB src/main.ts:44,152,156,276,314,371.
- Hub deploy: .github/workflows/deploy.yml:1-41: push to main (and manual) -> checkout@v5, setup-node@v5 node 24 with npm cache, configure-pages@v5, `npm ci`, `npm run check`, upload-pages-artifact@v4 `dist`, deploy-pages@v4; env github-pages. Hub has no PR CI (HUB docs/HANDOFF.md:42). Handoff next step: bump Pages actions for Node 20 deprecation, game repos use the same versions (HANDOFF.md:22,21).
- Hub copy staleness: HUB docs/HANDOFF.md:4 and STATUS.md:13 say "REHARM, STEPWISE, MEND live" but games.ts shows 4 live (CHORD TRENCH added in commit 8ea729e; header of git log). Playtest also covered 3 only.

### Inferences
- A new game is "plugged in" by: (1) own repo with `daily:v1:<id>` writer; (2) cover SVG + catalog entry in HUB games.ts (status 'live'); (3) bridge strip + next-card + optional lab chip in the game; (4) ideally add `storagePrefix` to the hub storage listener (src/main.ts:522) if its own keys should trigger refresh, though `daily:v1:` suffices; (5) update each existing game's next-card selection (if list is hard-coded). (3)-(5) unverified.
- Clean Sheet "denominator" grows with each live game, so a long (5+ min) fifth game increases the "complete everything" burden; the hub deliberately counts streak at >= 1 game, mitigating this (product-notes.md §2).
- Score fields must be easy to compress to a short label: `scoreLabel` leading token is reused in the compact share.
- Failures should still write `status: 'done'` (as STEPWISE does) if the design wants a lost day to count.

### Gaps
- Did not read src/ui/render.ts or src/ui/sheets.ts in full (card layout; how score/tier are displayed) and src/lib/prefs.ts (SEEN_KEY string verified only via HANDOFF.md:30 text).
- Unverified whether each game's "Up Next" card hard-codes the roster.

## 4. Tech stack, repo layout, design tokens

### Takeaway
All five repos (hub + 4 games) use Vite 8.3.7 + TypeScript 5.9.3 + Vitest 5.1.0, identical npm scripts, GitHub Pages under itailiors, `base: './'`. Three games are vanilla TS, STEPWISE is React 19. Code is copied between repos, not packaged. Each game owns its design tokens/identity.

### Cited Findings
- `npm run check` = `npm run typecheck && npm run test && vite build` in hub and all four games — HUB package.json:7-14; TRENCH, MEND, REHARM, STEPWISE package.json:7-14 (identical scripts: dev, build = tsc --noEmit && vite build, preview, test = vitest run, typecheck, check). Definition of done in TRENCH CLAUDE.md:20-21.
- Dependencies: hub = no runtime deps (package.json:15-19); TRENCH = no runtime deps; MEND and REHARM = `tone 15.1.22`; STEPWISE = react/react-dom 19.3.1 + @vitejs/plugin-react 6.3.0 (package.json of each).
- Frameworks: REHARM "Vanilla TS over React: smallest bundle for mobile Safari (JS 94 KB gz, mostly Tone)" — REHARM docs/HANDOFF.md:36; hub = vanilla TS (main.ts, ui/render.ts string templating); STEPWISE React.
- Deploy: every game has `.github/workflows/` (TRENCH pages.yml; MEND pages.yml; REHARM and STEPWISE deploy.yml). Pattern: push to main runs `npm run check` then deploys `dist/` to Pages (REHARM docs/HANDOFF.md:8, STEPWISE README.md:5, MEND docs/HANDOFF.md:10, hub deploy.yml). `SITE_URL` env makes og:image/og:url absolute via a small vite plugin (MEND vite.config.ts:1-46; REHARM docs/HANDOFF.md:8). Live URL pattern https://itailiors.github.io/<repo-slug>/ (HUB games.ts:24,51,73,115).
- Typical layout (game repo): `design/` (tokens.css + preview + specs, "never edited"), `assets/` or `public/assets/`, `src/` (domain folders: theory|engine|core, game|state, audio, ui, styles), `tests/`, `docs/HANDOFF.md`+`STATUS.md`, `.github/workflows/`. E.g. TRENCH src/{audio,game,input,theory,ui,vfx,styles} with src/game/{daily,hubRecord,persistence,rng,scoring,session,chordWindow}.ts (directory listing); MEND src/{audio,core,game,ui} with src/core/{daily,rng,composer,puzzle,validator,theory}.ts and src/game/{daily,share,state,storage}.ts; REHARM src/{audio,puzzles,share,theory,ui} with src/share/{daily,card,codec,storage}.ts; STEPWISE src/{audio,engine,game,state,styles,types,ui} with src/engine/daily.ts and src/state/{daily,scoring,storage}.ts.
- Daily-record module name: always a `daily`/`hubRecord` file exporting DAILY_KEY, DailyRecord type, buildDoneRecord, buildProgressRecord, shouldReplace, emitDaily/emit (REHARM src/share/daily.ts; STEPWISE src/state/daily.ts; MEND src/game/daily.ts; TRENCH src/game/hubRecord.ts). The `DailyRecord` interface is duplicated in each repo (copy), matching HUB src/types.ts.
- RNG/seed helpers: `hashString` (FNV-1a 32-bit) + `mulberry32` duplicated in TRENCH src/game/rng.ts:3-21, MEND src/core/rng.ts (+ seed `MEND|date`), STEPWISE src/engine/daily.ts:11-38 (adds murmur3 finaliser because raw FNV seeds gave correlated daily picks — STEPWISE engine/daily.ts:22-25), REHARM src/puzzles/index.ts:89-98 (mulberry32 only). Inference: a new game should copy the STEPWISE hash with the finaliser.
- Audio engines (separate per game, not shared): REHARM src/audio/engine.ts, MEND src/audio/engine.ts, both Tone.js with the same Rhodes presets/samples (MEND says "using Reharm's default sounds" — MEND src/audio/engine.ts:2); STEPWISE src/audio/synth.ts raw Web Audio; TRENCH src/audio/AudioEngine.ts raw Web Audio. iOS silent-switch workaround (audioSession + looping silent audio) appears in STEPWISE synth.ts:7-10 and REHARM/MEND via makeSilentWavDataUri (REHARM src/audio/engine.ts:17; MEND src/audio/engine.ts:18). REHARM's iOS silent-switch path is untested on a real iPhone (REHARM docs/HANDOFF.md:32-33); MEND audio never checked by ear on a phone (MEND docs/HANDOFF.md:15).
- Tests: Vitest, `environment: 'node'`, `tests/**/*.test.ts` (MEND vite.config.ts:41-45); generator stress tests over 365 days (MEND tests/puzzle.test.ts per docs/HANDOFF.md:20; STEPWISE README.md:11 "365-day generator stress test"); REHARM 176 tests (docs/HANDOFF.md:9). Hub tests: tests/{dates,reharmAdapter,share,storage,streak}.test.ts (directory listing).
- Design tokens: the HUB imports `design/tokens.css` directly ("single source of truth", HUB docs/HANDOFF.md:27; src/main.ts:1). Hub theme = "The Daily Sheet": parchment light (#F6E9C9 canvas, #1E2A78 ink blue, red pen #A52213, brass) plus a "Northgate" night theme — HUB design/tokens.css:1-60. Games do NOT share the hub's token file: each has its OWN `design/tokens.css` with its own prefix/identity: REHARM dark studio "Tactile Studio Hardware x NYT Games Daily Restraint" (Reharm/design/tokens.css:1-12); MEND "Precision Sound-Lab Bench (Hi-Fi Oscilloscope x OP-1)" dark (Mend/design/tokens.css:1-12); STEPWISE "Swiss Acoustic Minimalism & Architectural Precision", `--sw-*` variables, archival paper light (StepWise/design/tokens.css:1-12); TRENCH `--ct-*` deep-sea palette (#03070c void ... brass accents) (ChordTrench/design/tokens.css:12-29). I confirmed by `cmp` that Mend/design/tokens.css differs from the hub's at line 2. Per-game identity reaches the hub only through the cover SVG (assets/covers/<id>.svg) and the bridge's 8 `--bridge-*` variables (HUB design/bridge-spec.md:43-57; examples REHARM Midnight #16181D / accent #E8A849, STEPWISE Drafting Paper #EFECE3 / accent #0F5E57).
- Design workflow: games are built from a pre-made `design/` handoff (design/preview + ux-spec + motion-spec + brand-bible + tokens) produced separately, and code is wired to it; "visual layer finished, don't restyle" (TRENCH CLAUDE.md:7-9; STEPWISE README.md:21; MEND docs/HANDOFF.md:27). A new game therefore needs: tokens.css, preview, brand/art direction, cover SVG, OG image, favicon/icons (HUB product-notes.md §6 checklist).
- Hub-level: the hub's brand direction A "The Daily Sheet" (HUB docs/HANDOFF.md:26); hub also has design/brand-bible.md, ux-spec.md, motion-spec.md (not read).
- Phone-first: all games verified at 390×844 (REHARM docs/HANDOFF.md:23; playtests md:3). PWA manifest/icons exist in REHARM (docs/HANDOFF.md:24); MEND lists manifest as todo (MEND docs/HANDOFF.md:16).

### Inferences
- A new game repo can be bootstrapped by copying the TRENCH or MEND skeleton (vanilla TS; no framework) and the daily-record module. Time to first working version was apparently one session per game (inferred from handoff commit lists; not stated).
- Because tokens are per game, the fifth game needs its own accent/palette distinct from: parchment+blue ink (hub), brass/amber on midnight (REHARM #E8A849), teal on drafting paper (STEPWISE #0F5E57), oscilloscope dark (MEND), deep-sea navy with brass (TRENCH).

### Gaps
- Did not read the games' vite.config.ts besides MEND, nor their .github workflow contents (only file names); assumed identical to hub's deploy.yml, per README/HANDOFF statements.
- Reharm Lab repo not found locally, so its `move`/`mode` param implementation is unverified.
- STEPWISE game rule detail for hints and tutorial, hub `sheets.ts` first-run intro content beyond HANDOFF.md:11 not read.

## 5. Blind playtest summary (HUB docs/playtests/2026-11-27-gemini-blind.md)

### Cited Findings
- Method: four Antigravity agents (gemini-pro-orchestrator-neon, plan mode, empty workspace, no source), 390×844 headless Chromium, no audio, one playthrough each (md:3). Scores: Hub 8.5, STEPWISE 7.5, REHARM 7.5, MEND 6.5 (md:5-10). CHORD TRENCH not tested.
- Patterns across games: (1) numbering/count disagreements between hub and game (md:7,14); (2) mobile layout overflow at 844 px height; (3) unexplained scoring deductions or hidden rules; (4) share cards missing URL or countdown; (5) enharmonic spelling defaults; (6) answer-giving labels (MEND); (7) overlays/z-index. Audio, haptics, native share sheet not covered (md:40-41).
- Practical blind-playtest gotchas: timeout_s ~1500, "play once, max ~400 words"; headless screenshots catch mid-animation states (HUB docs/HANDOFF.md:39,43).

### Inferences
- Design lessons for a fifth game: state rules up front, keep one-screen phone layout at 390×844, include a full https URL in share text, explain every score deduction, avoid labels that give the answer, and plan for muted/headless testing.

### Gaps
- Playtest middle section for STEPWISE was truncated (md:23).
