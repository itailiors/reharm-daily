# Harmony skills as a new Reharm Daily puzzle: candidates and feasibility

Tags used below: **[V]** = verified against a cited source; **[I]** = my inference or design judgment (not sourced); **[H]** = checked by hand in this note.

## Q1. What do the live and planned games already cover? (the overlap baseline)

### Takeaway
The four live games cover open-ended melody reharmonization (REHARM), upper-voice voice-leading by semitone steps (STEPWISE), ear-based repair of melody/chord/root-bass/cadence (MEND) and real-time chord reading (CHORD TRENCH). Planned: ear grouping (QUARTET), meter (BARLINE), melody deduction (TAVDLE). So "reharmonize a melody", "smoothest voice-leading path", "chord quality ID", "cadence by ear" and "rhythm" are all taken.

### Cited Findings
- REHARM: 4-bar melody, the player picks chords for the open bars, "any legal progression passes, rarer moves score higher"; Lab links are Tritone Sub, Backdoor Dominant, Modal Interchange, Chromatic Mediant — repo file `src/data/games.ts` (local, read 2026-12-01).
- STEPWISE: "Move exactly one voice by one or two semitones to form another valid chord", golf-style par; solver is Dijkstra over chord masks — `src/data/games.ts`; `../StepWise/README.md` (local).
- MEND: 4 sabotaged lanes; validator rules: S2 chord must contain the bar's melody notes, S3 "bass = chord root (3rd/5th chips count as wrong)", S4 one candidate per cadence "mood" — `../Mend/docs/HANDOFF.md` (local). So MEND's bass lane only tests root choice, not line construction.
- CHORD TRENCH: read a chord symbol and play it on a touch piano before the bulkhead lands — `src/data/games.ts`.
- Planned QUARTET (16 sounds, 4 families by ear), BARLINE (downbeat/odd meter), TAVDLE ("daily note-and-melody deduction puzzle", rules still in design) — `src/data/games.ts`.
- The house pattern for generators already exists: seeded PRNG + re-roll until the validator accepts (MEND: "generator re-rolls days until each stage has exactly one accepted state; tests prove this for 365 days"; STEPWISE: 365-day generator stress test) — Mend HANDOFF, StepWise README (local).

### Inferences
- [I] Any new game must avoid: chords-under-melody as open choice (REHARM), moving upper voices by semitones toward a target (STEPWISE), ear-only diagnosis (MEND/QUARTET), symbol→keyboard reflex (CHORD TRENCH), and Wordle-style hidden-line guessing (TAVDLE, unknown rules).
- [I] Untouched harmony territory: bass-line construction, tension/avoid-note classification, inversions/slash chords, dominant-function families (V7 / subV7 / backdoor / vii°7), upper structures, guide-tone lines, chord-scale choice.

### Gaps
- TAVDLE's rules are not designed yet, so overlap with any "deduce a line of notes" game (see WALK below) can't be fully judged.

## Q2. The theory rule behind each skill (precise, with sources)

### Takeaway
Most candidate skills reduce to small, crisp rule sets that can be checked by code: avoid notes (half step above a chord tone, except on dominants), shared-tritone substitution, backdoor iv7–♭VII7–I, the walking-bass skeleton (root on 1, approach on 4), upper-structure triads over a dominant shell, and taxicab voice-leading distance. A few (chord-scale choice, comping, functional ear) are either contested or audio-only.

### Cited Findings
**Tritone substitution** — [V] "any dominant seventh chord can be replaced by the dominant seventh chord a tritone away, and the progression still functions the same way"; "The chords are related because they share the same tritone"; recognisable "by its chromatic resolution downward by a minor second" — [OMT2 6.6 Substitutions (LibreTexts)](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.06%3A_Substitutions); same chapter at [viva.pressbooks.pub](https://viva.pressbooks.pub/openmusictheory/chapter/substitutions/) (403 to fetch; content read via LibreTexts mirror).

**Secondary/applied dominants** — [V] "When a progression has root motion by fifth, the quality of the first chord can be changed to dominant seventh"; in the turnaround "a chain of applied V7s is a common variant" — [OMT2 6.6](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.06%3A_Substitutions).

**Modal interchange / mixture** — [V] "In jazz, the most common mixture chords are substituting iiø7 for ii7 and adding ♭9 to a V7 chord"; mixture is most effective with ♭6̂ — [OMT2 6.6](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.06%3A_Substitutions).

**Backdoor ii–V** — [V] iv7–♭VII7–I (Fm7–B♭7–Cmaj7 in C), named by Jerry Coker; first two chords borrowed from the parallel minor; the tonic is reached from a whole tone below with no leading tone — [Wikipedia: Backdoor progression](https://en.wikipedia.org/wiki/Backdoor_progression); B♭7 is closely related to G7 and D♭7 — [antonjazz.com](https://antonjazz.com/2012/01/backdoor-ii-v-progression/).

**Diminished passing chords** — [V] Cmaj7–C♯°7–Dm7: bass rises chromatically; the ascending passing °7 is the rootless V7♭9 of the target (C♯°7 = A7♭9 without root = V/ii) — [chordistry.gock.net](https://chordistry.gock.net/learn/diminished-passing-chords); extended chain Imaj7–♯I°7–ii7–♯II°7–iii7 — [jazz-guitar-licks.com](https://www.jazz-guitar-licks.com/blog/chords/diatonic-chord-progression-and-passing-diminished-chords.html). [I] Because °7 chords repeat every minor third, only 3 distinct dim7 pitch-class sets exist (12 ÷ 4) — arithmetic, not sourced.

**Coltrane / major-third cycles** — [V] roots move by major thirds, dividing the octave in three; Giant Steps centres B–G–E♭ connected by D7, B♭7, F♯7; textbook form in C: | C E♭7 | A♭ B7 | E G7 | C | — [Wikipedia: Coltrane changes](https://en.wikipedia.org/wiki/Coltrane_changes).

**Melody vs chord: chord tone / tension / avoid note** — [V] Berklee rule: "available tensions are a major ninth above their respective chord tones"; a diatonic note a half step above a chord tone is an avoid note; Imaj7: 9 and 13 available, 11 avoided; VI-7: 9 and 11 available, ♭6 avoided; IVmaj7 (Lydian): no avoid tones; dominants: any tension except 11 — Mulholland & Hojnacki, *The Berklee Book of Jazz Harmony* (2013), as quoted via [Scribd copy](https://www.scribd.com/document/444266584/Joe-Mulholland-Tom-Hojnacki-The-Berklee-Book-of-Jazz-Harmony-Berklee-Guide-2013-pdf) (search-snippet level, not page-verified). Tension table (Maj7: 9 #11 13; m7: 9 11; dom7: 9 ♭9 ♯9 ♯11 ♭13 13; m7♭5: 11 ♭13) — [Berklee Today](https://college.berklee.edu/berklee-today-55). Avoid notes "often a minor second (or a minor ninth) above a chord tone" — [Wikipedia: Jazz scale](https://en.wikipedia.org/wiki/Jazz_scale).
- **Conflict (must be handled by the generator):** the 13 on a Dorian ii-7 is "available" per Berklee's whole-step rule but other teachers avoid it because it makes a tritone with the 3rd — [zotzinguitarlessons.com](https://www.zotzinguitarlessons.com/blog/the-harmonic-tensions/) vs Berklee book above. Berklee Today also says natural 11 is not available on IV in a strict diatonic context, contradicting the book's "no avoid tones on IVmaj7" (the 11 of Fmaj7 is B♭, not diatonic, so the two likely refer to different notes — unresolved).

**Chord-scale choice** — [V] OMT pairs Ionian→maj7, Dorian→m7, Mixolydian→dom7 and chooses chord-scales from key centre via Roman numeral analysis — [OMT2 6.7 Chord-Scale Theory](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.07%3A_Chord-Scale_Theory). [V] Chord-scale system overview — [Wikipedia: Chord-scale system](https://en.wikipedia.org/wiki/Chord-scale_system).

**Guide tones (3rds/7ths)** — [V] OMT 3–7 paradigm: "you should typically use the third and seventh of the chord (omitting the fifth)"; "one voice will alternate between the third and the seventh"; "lead from the third of one chord to the seventh of the next" — [OMT2 6.3 Jazz Voicings](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.03%3A_Jazz_Voicings).

**Upper-structure triads** — [V] D major over C7 = C13♯11; G♭ over C7 = C7♭9♯11; A♭ over C7 = C7♯9♭13; A over C7 = C13♭9; naming US♭III etc. cites Levine — [Wikipedia: Upper structure](https://en.wikipedia.org/wiki/Upper_structure); "only 5 major triads" work as upper structures on a given dominant — [Piano With Jonny](https://pianowithjonny.com/piano-lessons/upper-structure-triads-the-ultimate-piano-chord-hack/).

**Voice-leading distance** — [V] Tymoczko: size of a voice leading = sum of semitone displacements ("smoothness", taxicab/L1 norm); alternatives L∞ and L2 — [Tymoczko, The Geometry of Musical Chords](https://dmitri.mycpanel.princeton.edu/voiceleading.pdf); [MTO 16.1](https://mtosmt.org/issues/mto.10.16.1/mto.10.16.1.tymoczko.html).

**Walking bass** — [V] skeleton: beat 1 = root, beats 2–3 = chord (or scale) tones, beat 4 = approach note, usually a half step above or below the next root — [LearnJazzStandards](https://www.learnjazzstandards.com/blog/learning-jazz/bass/write-walking-bass-line/); [FreeJazzLessons](https://www.freejazzlessons.com/walking-bass-line/); [Wheat's BassBook ch.16](https://wheatsbassbook.com/chapter_select.php?chapter=016). Sources stress these are starting rules, not laws (same pages).

**Pop chord statistics (for "real music" weighting)** — [V] IV and V appear as often as I; vi next; I→V is the most likely next chord after I (31%); I–V–vi–IV is the most common 4-chord loop — [Hooktheory blog, 1300 songs](https://www.hooktheory.com/blog/i-analyzed-the-chords-of-1300-popular-songs-for-patterns-this-is-what-i-found/). Hooktheory's progression index lists a "stepwise descending bass" family (~932 tabs at time of search) — [Hooktheory popular progressions](https://www.hooktheory.com/theorytab/popular-chord-progressions) (count from search snippet, not re-verified).

### Inferences
- [I] Skills with crisp, code-checkable rules (good generator material): avoid notes, walking-bass skeleton, inversions/bass contour, dominant families (V7/subV7/backdoor/°7), upper structures, guide tones.
- [I] Skills that are weak daily-puzzle fits: chord-scale choice (contested, multiple "right" scales per chord, quiz-like), comping rhythm (rhythm, BARLINE overlap), functional ear / Roman numeral by ear (fails "fully playable muted", QUARTET/MEND overlap), deceptive cadence (one fact, MEND stage 4 overlap), circle-of-fifths drawing (memorisation, little deduction).

### Gaps
- I could not fetch Levine's *Jazz Theory Book*, Terefenko or Hal Crook directly; Levine is cited only second-hand (via Wikipedia's upper-structure article). Berklee rules come from search snippets of a Scribd copy plus a Berklee Today page, not a page-checked print copy.
- No source found that ranks walking-bass "rules" formally; they are pedagogical heuristics, which is fine for a game but the in-game copy should say "the classic recipe", not "the rule".

## Q3. Ranked candidates (fun, generator/validator, scoring, mute path, overlap)

### Takeaway
Two candidates clearly bring a new skill AND a new interaction: **WALK** (walking-bass construction, a per-beat pitch-entry constraint puzzle) and **FITS** (chord tone / tension / avoid-note deduction, an assignment puzzle). **SLASH** (inversions to make a bass line) is cheap and very accessible but is the closest to "a STEPWISE mode". Everything ranked 4+ is either a thinner quiz or overlaps REHARM/STEPWISE enough that adding it as a mode to those games is the better move.

### Ranked table

Fun/novelty is 1–10 (my judgment [I]). Build cost: S ≈ 1 week of the existing stack, M ≈ 2 weeks, L ≈ 3+ weeks [I]. State-space sizes are counted [H]; runtime estimates are [I] (simple integer loops in JS run in the 10⁷–10⁸ ops/s range).

| # | Name idea | Skill (one idea) | Interaction | Failure mode | Generator / validator sketch | Scoring | Mute path | Fun / novelty | Build | Overlap risk |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **WALK** | Walking bass: root on beat 1, chord tones on 2–3, half-step approach on 4 | Fill a 4-bar × 4-beat pitch grid (tap a cell per beat; some beats given as clues), then hear it swing | Beat-4 note that doesn't lead into the next root; a leap the line can't make; wrong octave boxes you in | Seeded progression from a weighted template bank (ii–V–I–VI, I–vi–ii–V, blues 4-bar, backdoor, tritone-sub turnaround). Rules = hard constraints (root on 1, chord tone on 2–3, approach on 4, interval 1–5 semitones, pitch window). DP over (beat, pitch) counts solutions: 16 beats × ~20 pitches × ~20 = ~6,400 edge checks per count. Clue picker greedily adds the clue that most cuts the count until count = 1; re-roll if > 6 clues needed. ~16 counts/day ≈ 10⁵ ops ≪ 50 ms | Unique solution, so stars by mistakes (3 lives) or "checks used vs par"; optional golf variant = fewest total semitones | Full: pitch grid with root/chord-tone/approach colour hints; audio is the payoff, not required | 8 / 9 | M | Low vs live games; **medium vs TAVDLE** (also "deduce a line of notes"; TAVDLE rules unknown) |
| 2 | **FITS** | Every melody note against a chord is a chord tone, an available tension (9/11/13), or an avoid note (half step above a chord tone; dominants exempt except 11) | Assignment: drag a hand of 5–6 chord tiles under 5–6 melody notes (each tile once); one tile locked | Avoid-note crunch (F over Cmaj7, C over G7, F over Am7); "too plain" (chord tone where a tension was asked) | Pick key + 5–6 diatonic 7th chords + daily rule ("all tensions", "exactly two 13ths", "no chord tones on strong beats"). 3-class matrix from the Berklee table; enumerate all 5! = 120 / 6! = 720 permutations; choose lock tile(s) so exactly 1 passes. Exclude contested pairs (13 on ii-7) from rules or prove they never decide the answer. Diversity filter rejects days where every answer is the same tension number | Binary per tile + lives, or par variant "max colour" (tension=2, chord tone=1, avoid=bust) where par need not be unique | Full: staff + chord tiles; tap a placed tile to see "9th"/"avoid" labels after commit; audio plays the vertical crunch | 7 / 8 | S–M | **Medium vs REHARM** (both put chords under a melody; FITS is closed deduction, REHARM open choice) |
| 3 | **SLASH** | Inversions / slash chords: any chord tone may go in the bass, which lets the bass walk by step (C – G/B – Am – Em/G …) | Rotate-the-tile puzzle: tap each chord tile to cycle root → 1st → 2nd (→ 3rd for 7ths) until the bass line matches today's contour arrows | Picking a bass note that isn't in the chord; a leap that breaks the contour; over-using inversions | Seeded diatonic loop (Hooktheory-weighted) + daily contour (↓↓↓↓↓↑↑). Brute force 3⁸ = 6,561 (triads) to 4¹⁰ ≈ 1.05 M (7ths) combos, or DP 10 × 4 × 4 = 160 transitions. Accept day if ≥1 solution; lock chord 1 or score by fewest inversions so the optimum is unique | Taps vs par (each rotation = 1 tap) | Full: bass notes are printed under each tile; contour arrows; audio optional | 6 / 7 | S | **Medium vs STEPWISE** (voice motion, step limits); could be a STEPWISE "Bass day" twist |
| 4 | DOORS | Dominant families: a tonic can be entered by V7 (front), subV7 (side, shared tritone), ♭VII7 (backdoor) or vii°7 | Route-building: between fixed tonic "stations", place a dominant door tile from a limited hand so the bass line meets a daily constraint (e.g. all chromatic) | Resolving a dominant the wrong way (thinking D♭7 goes to G♭ not C); using a door twice | 6 stations × 4 doors = 4⁶ = 4,096 combos; filter so exactly one hand assignment meets the bass constraint | Binary + lives | Full (symbols + bass line) | 6 / 6 | M | **High vs REHARM** (tritone/backdoor are REHARM's Lab moves) → better as a REHARM weekly mode |
| 5 | GUIDE | Guide-tone line: 3rds and 7ths define the chord; in fifth motion the 7th falls a half step to the next 3rd | Draw one line through a column grid (one cell per chord); cells show all chord tones, player must pick 3 or 7 and move ≤ 2 semitones | Landing on root/5th (hollow line); a leap | DP over 8 chords × ~4 cells; ensure unique minimal path | Semitones vs par | Full | 6 / 5 | S | **High vs STEPWISE** (smoothest-motion path, same golf par) |
| 6 | STACKS | Upper-structure triads: a triad over a dominant shell spells specific tensions (D/C7 = 13♯11) | Matching: 5 dominant shells with requested tension sets × 5 triad tiles | Triad that adds 11 or a natural 9 where ♭9 was asked | 5! = 120 permutations; unique matching by lock tile | Binary + lives | Full | 5 / 7 | S | Low overlap but niche: hard for non-musicians |
| 7 | PASSING | Diminished passing chords: only 3 dim7 sets exist; ♯I°7 = rootless V7♭9 of ii | Fill gaps in a whole-step bass with one of 3 dim7 tiles (each tile covers 4 bass notes) | Choosing a °7 that doesn't contain the target's leading tone | Tiny search (3^gaps ≤ 3⁶ = 729) | Binary | Full | 5 / 6 | S | Medium (REHARM/STEPWISE: STEPWISE already links "Diminished Pivot") → fold into DOORS |
| 8 | AXIS | Coltrane / major-third cycles and the tritone axis | Spin a 12-key dial; hop between key centres using dominants a fifth above each target | Picking a dominant a tritone off (sounds like the axis but goes elsewhere) | 12 keys × small move set; BFS | Hops vs par | Full | 5 / 6 | M | Medium (REHARM chromatic mediant); too advanced for the non-musician half |
| 9 | SCALES | Chord-scale choice | Pick a mode per chord from key context | Wrong mode on a borrowed chord | Small, but "right answer" is contested (several valid scales) | Binary | Full | 3 / 4 | S | Low, but a quiz |
| 10 | BORROW | Modal interchange spotting | Tag chords as borrowed from parallel minor | Missing ♭VI/♭VII/iv | Trivial | Binary | Full | 3 / 3 | S | High (REHARM's Modal Interchange); quiz |
| 11 | ROMAN EAR | Functional ear (Roman numerals by ear) | Hear a loop, label numerals | Mishearing vi vs IV | Easy to generate | Binary | **None: fails mute constraint** | 4 / 3 | S | High (QUARTET, MEND cadence lane) |
| 12 | PEDAL / DECEPT | Pedal points; deceptive cadence V→vi | Pick chords over a held bass / predict the resolution | — | Small | Binary | Partial | 3 / 3 | S | High (MEND cadence moods); one fact, not a daily skill |

(Comping rhythm and circle-of-fifths drawing were considered and dropped: rhythm overlaps BARLINE; circle drawing is memorisation with no deduction step [I].)

### Inferences
- [I] Puzzle (not quiz) quality comes from **interacting constraints**: WALK (adjacent beats constrain each other, and beat 4 is fixed by the *next* bar), FITS (each chord tile used once, so one placement forces others), SLASH (each choice limits the next bass step). The thin candidates (9–12) have independent per-item answers, which makes them quizzes.
- [I] Par/optimisation instead of a unique answer removes the uniqueness burden from the validator (only the optimum value must be computed exactly). FITS and SLASH can run either way; WALK works best with Sudoku-style unique answers, because the golf variant ties often (see worked example: two different lines both reach the minimum of 16 semitones).

### Gaps
- No playtest data; fun scores are judgment only.
- Runtime numbers are estimated from operation counts, not measured.

## Q4. Top 3 in detail, with hand-checked worked examples

### Takeaway
All three worked examples below were solved by hand and have exactly one solution under the stated rules (WALK: unique from 2 clues out of 20 legal lines; FITS: unique with 1 locked tile, 3 solutions without it; SLASH: 2 solutions without a lock, 1 with chord 1 locked in root position, par 3 taps).

### Cited Findings
- WALK rules come from the walking-bass skeleton (root on 1, chord tones on 2–3, half-step approach on 4) — [LearnJazzStandards](https://www.learnjazzstandards.com/blog/learning-jazz/bass/write-walking-bass-line/); [FreeJazzLessons](https://www.freejazzlessons.com/walking-bass-line/). Their own example over Dm7→G7 is D F A A♭ — same page.
- FITS classifications come from the Berklee available-tension rule — [Berklee Book of Jazz Harmony via Scribd](https://www.scribd.com/document/444266584/Joe-Mulholland-Tom-Hojnacki-The-Berklee-Book-of-Jazz-Harmony-Berklee-Guide-2013-pdf); [Berklee Today](https://college.berklee.edu/berklee-today-55).
- SLASH uses the Pachelbel-style descending bass family from Hooktheory's progression index — [Hooktheory popular progressions](https://www.hooktheory.com/theorytab/popular-chord-progressions).

### Inferences

#### 1. WALK — "Walk the changes" (recommended #1)
- **Aha [I]:** beat 4 is decided by the *next* bar, so you solve backwards from the downbeats; the pitch window means picking the wrong octave for the root traps you two beats later.
- **Rules shown to the player:** (1) beat 1 = the chord's root; (2) beats 2–3 = any chord tone (1, 3, 5, 7); (3) beat 4 = a half step above or below the next bar's root; (4) every move is 1–5 semitones (no repeats, nothing bigger than a 4th); (5) stay inside the window; the line loops (bar 4 beat 4 leads into bar 1 beat 1).
- **Daily generator:** seeded template (weights from Hooktheory/jazz-standard frequency) → transpose to a seeded key → window of 13–20 semitones → DP count → greedy clue placement to uniqueness → reject if >6 clues or if solving needs no use of rule 3 (lesson guard: at least two beat-4 cells must be forced only by rule 3).
- **Difficulty knob:** bars (2→4), window width (narrow = harder octave choices), chord tones vs scale tones on 2–3 (weekend: allow scale steps), clues (6 → 2), two chords per bar (root + approach only).
- **Scoring:** 3 lives; stars = lives left; share = 🟩/🟥 per beat (no pitches, spoiler-free).
- **Mute path:** pitch grid with highlighted chord tones per bar and an "approach" marker on beat 4 rows; the playback (Web Audio triangle/sine through a lowpass "pluck", swing 2:1) is the reward but not required.
- **Worked example [H]** (2-bar loop shown; production uses 4 bars). Chords: **Dm7 | G7 |** (loops). Window D2–D3 (MIDI 38–50). Clues: **bar 1 beat 3 = D2**, **bar 2 beat 3 = D2**.
  - In-window options: Dm7 tones D2 F2 A2 C3 D3; G7 tones D2 F2 G2 B2 D3; root of G7 only G2; approaches to G: F♯2 or A♭2; approaches to D: E♭2 or C♯3 (C♯2 and E♭3 fall outside).
  - Without clues there are **20 legal lines** (bar 1 has 3 paths from D2 and 5 from D3; bar 2 has 5 paths ending E♭2, which force a D2 downbeat, and 1 ending C♯3, which forces D3: 5×3 + 1×5 = 20).
  - Deduction: bar 1 beat 2 must be a Dm7 tone 1–5 semitones from D2 and not D2 → **F2** (A2 is 7 away). Beat 1 = root within 5 of F2 → **D2** (D3 is 9 away). Beat 4 from D2: F♯2 is 4 away ✓, A♭2 is 6 ✗ → **F♯2**. Bar 2 beat 1 = **G2** (only G in window). Beat 2 must be within 5 of G2 and of D2 and differ from both → **F2** (B2 is 9 from D2). Beat 4 from D2: E♭2 (1) ✓, C♯3 (11) ✗ → **E♭2**, which leads by a half step into the D2 downbeat ✓.
  - **Unique solution: D2 F2 D2 F♯2 | G2 F2 D2 E♭2 |** (intervals 3,3,4,1 | 2,3,1,1 — all legal).
  - Golf variant check: the smoothest legal lines (total 16 semitones) are D2 F2 A2 A♭2 | G2 F2 D2 E♭2 and D3 C3 A2 A♭2 | G2 B2 D3 C♯3 — a tie, which is why WALK should use clue-uniqueness, not golf, as its main score.

#### 2. FITS — "Colour the melody" (recommended #2)
- **Aha [I]:** the same note is gorgeous over one chord and ugly over another; the ugliness is always a half step *above* a chord tone, and dominants get away with more.
- **Classification for C major, 7th chords [H from Berklee rules]:**

  | Note | Cmaj7 | Dm7 | G7 | Am7 | Fmaj7 |
  |---|---|---|---|---|---|
  | C | CT | CT | **avoid (11)** | CT | CT |
  | D | 9 | CT | CT | 11 | 13 |
  | E | CT | 9 | 13 | CT | CT |
  | F | **avoid (11)** | CT | CT | **avoid (♭13)** | CT |
  | G | CT | 11 | CT | CT | 9 |
  | A | 13 | CT | 9 | CT | CT |
  | B | CT | 13 (contested) | CT | 9 | ♯11 |

- **Worked example [H].** Melody (one note per bar): **B – G – D – A – E**. Hand: Cmaj7, Dm7, G7, Am7, Fmaj7 (each once). Rule of the day: *every melody note must be a tension (9, 11, 13), never a chord tone or avoid note.* Locked: **bar 1 = Fmaj7**.
  - Tension options: B {Am7, Fmaj7} (Dm7's 13 is contested; irrelevant here); G {Dm7, Fmaj7}; D {Cmaj7, Am7, Fmaj7}; A {Cmaj7, G7}; E {Dm7, G7}.
  - With bar 1 = Fmaj7: G → **Dm7** (11); then E → **G7** (13); then A → **Cmaj7** (13); then D → **Am7** (11).
  - **Unique solution: Fmaj7 (B = ♯11) | Dm7 (G = 11) | Am7 (D = 11) | Cmaj7 (A = 13) | G7 (E = 13).** The contested Dm7/B pair is never in play, so the answer holds under either teaching tradition.
  - Without the lock there are several solutions (the same note set with melody D–E–G–A–B gives 3), so the validator must pick lock tiles.
  - Diversity filter example: melody D–E–G–A–B with bar 1 locked to Cmaj7 is also unique, but every answer is a 9th (Cmaj7, Dm7, Fmaj7, G7, Am7). The generator should reject it as single-pattern.
- **Difficulty knob:** 5 → 6 tiles; add altered dominants (♭9 is legal on G7, an avoid note on Cmaj7); minor keys (iiø7: 11 and ♭13); fewer locks; rules like "exactly one ♯11".
- **Scoring:** lives (3) or par mode; share = row of coloured tension pips, no notes shown.
- **Mute path:** staff + keyboard strip showing the melody note against the chord's tones (the half-step-above gap is visible on the keys); audio plays the crunch.
- **Overlap honesty:** FITS could instead ship as a REHARM weekly mode ("Fit day: fixed hand, no rarity"). The case for a separate game is that its interaction (closed assignment with locks) and failure mode (avoid-note classification) differ from REHARM's open palette and rarity score.

#### 3. SLASH — "Bass by inversion" (cheap #3)
- **Aha [I]:** you don't need new chords to make a bass line walk; you just choose which chord tone goes on the bottom.
- **Worked example [H].** Chords (Pachelbel-style loop, C major): **C | G | Am | Em | F | C | F | G**. Contour: ↓ ↓ ↓ ↓ ↓ ↑ ↑ (each move 1–2 semitones in the arrow's direction). Chord 1 locked in root position.
  - Bass options: C{C,E,G} G{G,B,D} Am{A,C,E} Em{E,G,B} F{F,A,C} C{C,E,G} F{F,A,C} G{G,B,D}.
  - From C: down 1 = B ∈ G ✓ → **G/B**; from B: down 2 = A ∈ Am → **Am**; A → down 2 = G ∈ Em → **Em/G**; G → down 2 = F → **F**; F → down 1 = E → **C/E**; E → up 1 = F → **F**; F → up 2 = G → **G**.
  - **Unique solution (with lock): C – G/B – Am – Em/G – F – C/E – F – G**, bass C B A G F E F G. **Par = 3 taps** (three tiles rotated once each).
  - Without the lock a second solution exists: C/E – G/D – Am/C – Em/B – F/A – C/G – F/A – G/B (bass E D C B A G A B, 8 inversions). The validator either locks a tile or scores "fewest inversions", which makes the first line the unique optimum.
- **Difficulty knob:** 7th chords (4 rotations), chromatic contours (1-semitone moves only, forcing e.g. Am/G♯-type line clichés), one blank tile filled from a palette.
- **Overlap honesty:** this is the weakest standalone of the three. It reuses STEPWISE's "step limit" idea on the bass voice. If build budget is tight, ship it as a STEPWISE weekday twist instead.

### Gaps
- Not playtested; difficulty and 1–3 minute timing are estimates.
- The 2-bar WALK example is smaller than production; a 4-bar version should be generated and checked by code (DP solution count = 1) before trusting clue counts.
- FITS minor-key and altered-dominant tables still need writing and checking against a print Berklee or Levine source.

## Q5. Skeptic check: does any candidate beat "more puzzles / modes for an existing game"?

### Takeaway
Yes, but only WALK clearly does: it teaches a skill none of the games touch (bass-line construction), with a new interaction (per-beat pitch entry with clues) and a new failure mode (an approach note that doesn't lead into the next root). FITS is a real new skill but sits next to REHARM's chords-under-melody surface. SLASH, DOORS, GUIDE and PASSING would deliver more value as modes of STEPWISE or REHARM than as new games.

### Cited Findings
- MEND's bass lane only accepts the chord root ("3rd/5th chips count as wrong"), so bass *line* skills are not covered anywhere in the hub — `../Mend/docs/HANDOFF.md` (local).
- REHARM's Lab links already cover tritone sub, backdoor dominant, modal interchange and chromatic mediant; STEPWISE links Diminished Pivot — `src/data/games.ts` (local).

### Inferences
- [I] Recommendation order: build **WALK** next; prototype **FITS** as a REHARM "Fit day" first and promote it to its own game only if it plays well; put **SLASH** (and GUIDE) into STEPWISE as weekday twists; put DOORS/PASSING into REHARM as weekly constraint days.
- [I] Biggest risk for WALK: TAVDLE (melody deduction) may end up too similar. Settle TAVDLE's rules before committing, or merge the two ideas (TAVDLE = melody line, WALK = bass line under changes).
- [I] All top candidates fit the hard constraints: generator + validator only (no puzzle bank), seeded from the local date, state spaces of 10²–10⁶, synthesis-only audio (a bass pluck and an EP voice), and a muted-playable visual path.

### Gaps
- No data on whether the "curious non-musician" half can play WALK without prior note-reading; a colour-coded grid is the proposed mitigation, untested.
