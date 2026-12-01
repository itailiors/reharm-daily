# Daily-puzzle game landscape: what makes a daily game stick or die

Research date 2026-12-01. Method: WebSearch summaries plus WebFetch of primary/secondary pages. Note that WebSearch results are model-summarised; claims below marked "(search summary)" were not verified on the page itself. Several pages (Fast Company, Axios, CNN) returned 403/451 and were not read in full.

## 1. Retention loops: streaks, freezes, stats, scarcity, reset timing, archive

### Takeaway
Wardle chose once-a-day deliberately (copied from NYT Crossword/Spelling Bee) for a ~3 minute habit; NYT says streak loss does not appear to push players away. Duolingo (the only source with experiment numbers, all secondhand) says streak freezes and low-friction streak credit drive retention, with loss aversion kicking in at about day 7. The most common player request for Waffle was cross-device stats/streak saving, so local-only storage is a known pain point for a no-backend game.

### Cited Findings
- Wordle's once-a-day limit was prompted by NYT Crossword and Spelling Bee each being playable once per day; Wardle: "I just wanted a game that was just three minutes of your time a day, and that's it." The limit added a social element he had not planned. — [Game Developer, GDC 2022 talk coverage](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- Wardle reportedly described one puzzle a day as creating scarcity that leaves people wanting more, and said the shared single word is why it caught on (search summary of Slate/Syntax/RNZ interviews; not verified on-page) — [Slate interview](https://slate.com/culture/2022/01/wordle-game-creator-wardle-twitter-scores-strategy-stats.html), [Syntax #430 transcript](https://syntax.fm/show/430/creator-of-wordle-josh-wardle/transcript)
- Before NYT, Wordle stats lived in the local browser, so a new phone meant starting over; NYT tied stats to a free account so streaks persist. NYT's Knight said earlier app launch would have reset stats for those not logged in. — [Slate, Sept 2022](https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html)
- Feb 2022: NYT migration accidentally reset some players' streaks; NYT acknowledged it, fixed a calculation issue the same day, and said old-URL redirect carries streaks over. Shows how strongly players care about streak data. — [PC Gamer](https://www.pcgamer.com/wordle-streak-glitch-fixed-after-move-to-new-york-times-website/), [Kotaku](https://kotaku.com/wordle-new-york-times-streaks-broken-nyt-migration-dail-1848525236)
- NYT's Jonathan Knight (CNN, Mar 2024) reportedly said breaking a streak has not really reduced desire to keep playing Wordle and spurs people on; subscribers who engage with both news and games weekly have the strongest long-term retention (search summary; CNN page returned 451 and was not read) — [CNN](https://edition.cnn.com/2024/03/14/us/wordle-new-york-times-cec)
- Waffle's most common player request: save stats/streaks to move to a new phone. Not planned at launch. Waffle tracks streaks, has an archive and a "Deluxe Waffle" mode. — [hey.gg Waffle write-up](https://www.hey.gg/blog/wafflegame)
- Duolingo (Lenny's Podcast, Dec 2024, Jackson Shuttleworth, retention PM): loss aversion kicks in around day 7, with retention gains flattening after; streak freeze as "insurance"; multiple freezes was a major DAU driver; 3 freezes no better than 2; flexibility shrinks as streaks grow; "bend, don't break". — [Lenny's Podcast transcript (GitHub copy)](https://github.com/ChatPRD/lennys-podcast-transcripts/blob/main/episodes/jackson-shuttleworth/transcript.md), summary via [Apple Podcasts listing](https://podcasts.apple.com/us/podcast/behind-the-product-duolingo-streaks-jackson/id1627920305?i=1000680424525)
- Secondary blogs quote "+21%" for streak freeze and ">40% more 7+ day streak learners when any lesson counts", with no primary citation; the two sources describe the 21% differently. Treat as unverified. — [Batlab substack](https://batlab.substack.com/p/the-billion-dollar-feature-how-duolingo), [Trophy case study](https://trophy.so/blog/duolingo-gamification-case-study)
- Reset timing: Wordle and Globle reset at player-local midnight; Semantle at UTC; Nerdle at GMT (local optional); Poeltl and Bracket City at US Eastern. Of 159 games catalogued, 61 local, 34 UTC, 46 New York. UTC downside: reset lands at odd hours (e.g. 11:00 in Sydney in July). Local downside: friends in different zones are on different puzzles, spoilers leak. (aggregator, unofficial) — [todaysdailies.com](https://todaysdailies.com/daily-game-reset-times), [dailygamehub](https://dailygamehub.com/daily-games-reset-times)
- Puzzmo (Zach Gage): limits archive, extra puzzles, leaderboards, groups to subscribers; slow-growth signups of ~500/day; games "not designed to be played for hours on your couch". Pile-Up Poker allows only five hands a day on Puzzmo vs endless on the app; Gage frames this as resisting dark patterns. — [Game Developer](https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever), [Six Colors](https://sixcolors.com/post/2024/08/interview-game-developer-zach-gage-on-pile-up-poker-and-resisting-dark-patterns/)
- Contexto offers archive and unlimited mode plus ad removal; Squaredle/Waffle-style archives exist as modes. — [Contexto](https://contexto.ie/), [hey.gg Waffle](https://www.hey.gg/blog/wafflegame)
- Adrian Hon's review calls Puzzmo's daily puzzles good but "sullied by stressful gamification" (scoring/leaderboard pressure). — [Substack review via search](https://adrianhon.substack.com/p/puzzmo)

### Inferences
- Local-only streaks are a real limitation; a static site can mitigate with localStorage plus an exportable/importable "save code" (inference from Waffle's top request).
- Local-midnight reset matches Wordle/Globle and needs no server; accept that spoiler timing differs across zones (inference).
- A single "grace day" (one freeze, auto-applied) fits Duolingo's finding that 2 beats 3 and diminishing returns; with one-play-a-day, 1 freeze is a cheap pick (inference, untested).
- NYT's claim that streak loss does not drive players away suggests streak is a bonus, not the core loop; the core is the puzzle itself (inference).

### Gaps
- No NYT primary data on streak-length vs retention. No independent experimental data on streaks in puzzle games (Duolingo figures are secondhand blogs). No primary source on why most dailies chose local vs UTC.

## 2. Share mechanics

### Takeaway
Wordle's emoji grid was invented by players (Elizabeth S, New Zealand), shows process without spoiling content, and deliberately omitted the URL. Result is a cryptic "club" signal. Sharing later migrated to private group chats.

### Cited Findings
- Grid came from a player who typed out results with emoji; others copied; Wardle built it in. Wardle: grid "becomes a way in which you can share that story really easily." Non-players saw grids as a cryptic signal, "like a club to join". Left URL out because uneasy encouraging sharing for the game's benefit. — [Game Developer, GDC 2022](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- Naming the NZ player "Elizabeth S" and the criticism over missing URL: (search summary) — [Slate](https://slate.com/culture/2022/01/wordle-game-creator-wardle-twitter-scores-strategy-stats.html)
- Timeline: 90 players Nov 1 2021; 300,000+ Jan 2 2022; 2M+ a week later; 1.2M results shared on Twitter Jan 1-13 2022; example share text "Wordle 196 4/6" + colored rows. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)
- NYT's Knight (Sept 2022): sharing shifted from Twitter to private group chats with "very consistent, ongoing sharing behavior"; publicly shared grids fell from 300k+/day to ~30k on a tracked day (tracker not conclusive). — [Slate, Sept 2022](https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html)
- Connections: NYT editorial director Everdeen Mason says it is "more memeable" and its screenshots are easy to joke about. — [Slate, Jul 2024](https://slate.com/life/2024/07/connections-nyt-today-wordle-wyna-liu.html)
- Bandle: players share results in Slack/Reddit threads; daily Reddit discussion; streamers drove growth. — [Berklee Online](https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/)
- Elsewhere: no share formats for Heardle, Framed, Waffle documented in pages I read. Waffle page did not describe format.

### Inferences
- A music-theory grid could use emoji per attempt/hint (e.g. squares per guess) and a puzzle number; omitting score-revealing answer text keeps it spoiler-free (inference from Wordle design).
- Wardle omitted URL for values reasons; for an indie, including a short URL is a growth trade-off. This is a judgment call, no evidence either way found.
- Group-chat sharing is the durable channel; design the text to paste cleanly in WhatsApp/iMessage (inference).

### Gaps
- No primary Elizabeth S interview located. No data on whether URL in share text improves acquisition.

## 3. Difficulty curve, fairness, ambiguous puzzles

### Takeaway
NYT Crossword uses a Mon-Sat ramp; Connections uses four fixed colour tiers in one puzzle; Wordle's fairness comes from familiar words and a shared answer. Word-list controversies are the main fairness failures.

### Cited Findings
- NYT Crossword: easiest Monday, hardest Saturday; Shortz (editor since 1993) steepened the slope; Sunday is a bigger (21x21) puzzle pitched around Wed/Thu; Fri/Sat themeless. Sources vary slightly on Sunday level. — [Wikipedia: NYT crossword](https://en.wikipedia.org/wiki/The_New_York_Times_crossword), search results above
- Connections: 16 words, 4 groups of 4, one category per tier (yellow easiest to purple hardest), red herrings common; launched June 12 2023 in beta; the team considered hot-to-cold and traffic-light schemes. — [Wikipedia](https://en.wikipedia.org/wiki/The_New_York_Times_Connections), [Slate](https://slate.com/life/2024/07/connections-nyt-today-wordle-wyna-liu.html)
- Wyna Liu builds boards herself, ~2 hours each, starting from a seed word; says difficulty is "very subjective" and is a guide; Mason says team does not aim to frustrate. — [Slate](https://slate.com/life/2024/07/connections-nyt-today-wordle-wyna-liu.html)
- Liu names three difficulty levers: word familiarity, categorization ambiguity, wordplay variety (search summary of Newsweek) — [Newsweek](https://www.newsweek.com/connections-hints-tips-advice-creator-1910362)
- Wordle: prototype list ~13,000 words, narrowed to ~2,000 familiar by Wardle's partner Palak Shah; Wardle argues answers should be words players have likely heard. NYT removed obscure words (AGORA), later FETUS (May 2022) and others; by July 2022 seven words removed, which desynced cached versions and broke score comparison. New editor Tracy Bennett (Nov 2022) drew complaints on words like PARER, RUPEE, CONDO. — [Game Developer](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success), [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle), [Slate, Sept 2022](https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html)
- NYT has no completion-rate target for Wordle; its stated goal is common words most people know. — [Slate, Sept 2022](https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html)
- Axios headline (GDC 2022): Wordle originally had a much harder word list (page not readable; 403) — [Axios](https://www.axios.com/2022/03/25/wordle-wordlist-josh-wardle-gdc)
- Waffle: puzzles curated, with rules and heuristics; limited swaps; stars from remaining swaps; list reviewed for UK/US recognisability (e.g. DILLY removed). — [hey.gg](https://www.hey.gg/blog/wafflegame)
- Bandle: creator uses an ML model (built by a Reddit fan) estimating the share of players who identify a song within five clues, accurate to ~15 percent, to screen songs; easiest "We Will Rock You", hardest "Iron" (Woodkid). — [Berklee Online](https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/)

### Inferences
- A weekday ramp (easy Mon, hard Sat) is proven in crosswords; a 1-3 minute music game could map weekday to harder chord/voicing content, or use an in-puzzle tiering like Connections (inference).
- For music theory, "familiar" means familiar to the target audience; pre-screen items like Bandle's difficulty model or Wardle's familiarity sort (inference).
- Unsolvable/ambiguous days are the main risk; every answer must be unambiguous by construction, and a fix must not desync players (the cached-version problem in July 2022).

### Gaps
- No quantitative data on weekday play/completion for any daily. Connections-specific complaint corpus not retrieved.

## 4. Failure states, partial credit, par/score

### Takeaway
The shareable story is the process, not just the win: Wordle's grid shows how you got there; Waffle's stars give graded scores; Zachtronics histograms give relative position.

### Cited Findings
- Wordle: six guesses; WordleBot (Apr 2022) rates luck and skill. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)
- Waffle: limited swaps, remaining swaps give star score; players chase five stars consistently and want more recognition for it. — [hey.gg](https://www.hey.gg/blog/wafflegame)
- Zachtronics (Opus Magnum): scored on cycles, cost, area; histogram of all players shown after each level; friends leaderboard; "Top Percentile" view after the campaign. Zachtronics deliberately gives no in-game rewards for optimization so optimizers are intrinsically motivated; cycles is "one of their best metrics" because players grasp it immediately (Amp Hour, via search summary). — [Game Developer, Road to the IGF](https://www.gamedeveloper.com/business/road-to-the-igf-zachtronics-i-opus-magnum-i-), [The Amp Hour #332](https://theamphour.com/332-an-interview-with-zach-barth-of-zachtronics/), [biggieblog](https://biggieblog.com/tracking-the-global-opus-magnum-records/)
- Connections gives four mistakes (search knowledge, not found on page read; Wikipedia page did not state it) — unverified.
- Puzzmo: many puzzles deliberately lack unique solutions; leaderboards are subscriber features; critic Hon finds the gamification stressful. — [Game Developer](https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever), [Hon](https://adrianhon.substack.com/p/puzzmo)

### Inferences
- A par-based score (e.g. number of hints/attempts, stars) gives a lose-state that is still shareable, and avoids binary win/loss (inference).
- Static-site histograms are not possible without a backend; a deterministic "par" computed from the puzzle (solver-optimal) is the zero-backend analogue of the Zachtronics histogram (inference).

### Gaps
- No sources found specifically on loss-state sharing behaviour in Wordle (X/6 fails). Framed, Costcodle, Squareword, Quordle, Nerdle failure-state design not covered by sources read.

## 5. Why weaker clones faded; Heardle's end

### Takeaway
Wordle itself peaked Mar 2022 and fell to ~half by Mar 2023 while staying large. Heardle died due to music licensing/ownership structure plus acquirer priorities. Critics note third/fourth-order clones lacked the original's hook.

### Cited Findings
- Wordle player count peaked March 2022, about half by March 2023; 4.8 billion plays in 2023. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)
- Heardle: launched 26 Feb 2022 (Omakase Studios, anonymous London designer); Spotify acquired July 2022; closure announced April 2023; shut down 5 May 2023. Spotify's statement: it was focusing on other products/features for music discovery. — [Musicianle history](https://musicianle.com/heardle) (promotes competing games; clone claims unsourced), [Variety](https://variety.com/2023/digital/news/spotify-shuts-down-heardle-1235583544/) (page redirected; read via search summary), [Rolling Stone](https://www.rollingstone.com/music/music-news/spotify-shut-down-wordle-music-game-heardle-1234715302/)
- Commentators (search summary): Heardle was a standalone site, not integrated into the Spotify app; interest faded with the Wordle hype; cost trimming. — [TechRadar](https://www.techradar.com/news/spotify-just-killed-the-best-wordle-like-game-for-music-fans)
- Musicianle argues clip games need music licences that small projects cannot hold; lyrics and art are separately licensed; factual metadata comes from open databases. Opinion from an interested party. — [Musicianle](https://musicianle.com/heardle)
- Bandle: genre song packs are the biggest revenue; a large share of revenue goes to music licensing. — [Berklee Online](https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/)
- Engadget 2024: Framed one of the earliest and best clones; Tradle a third/fourth-order clone with little relation to Wordle; Costcodle "mostly empty calories" since usually finishable in seconds. — [Engadget](https://www.engadget.com/gaming/best-online-games-puzzles-120059484.html) (search summary)
- Immaculate Grid launched April 4 2023, 200k+ daily players per a Lindy's piece (about a year old, so dated). — [Lindy's Sports](https://lindyssports.com/other-sports/how-i-play-immaculate-grid-the-wordle-for-sports-nerds), [Wikipedia](https://en.wikipedia.org/wiki/Immaculate_Grid)
- NYT enforced trademark/DMCA against clones; sued Worldle's developer over trademark. Avoid "-le" names that resemble Wordle. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)
- Quordle acquired by Merriam-Webster Jan 2023. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)

### Inferences
- A music-theory game with synthesised (not recorded) audio avoids Heardle's licensing trap entirely (inference; Bandle's MIDI re-creations suggest similar logic but I found no source on Bandle's licensing approach).
- Clones that only reskin the Wordle loop (Costcodle-style, seconds long) lack an "aha"; the sources say this only as an editorial opinion, so treat as inference.
- Avoid a name using "-dle" (legal risk shown above).

### Gaps
- No hard usage-decline data for any individual clone. No creator postmortems found for Squareword, Framed, Costcodle, Tradle, Quordle. No source I read gives a full postmortem for Heardle from its creator.

## 6. Procedural vs hand-authored puzzle banks

### Takeaway
Most successful dailies are human-curated even if tool-assisted: Waffle (algorithm plus human check), Bandle (hand-picked and hand-built), Connections (one editor), Wordle (list-based answers pre-curated). Procedural-only risk is dull or broken days.

### Cited Findings
- Waffle: algorithm by Robinson, but "curated, not purely procedural"; humans play and judge each puzzle; process increasingly automated but checks on move count, difficulty, feel continue. — [hey.gg](https://www.hey.gg/blog/wafflegame)
- Connections: hand-built by Liu, ~2 hours per board. — [Slate](https://slate.com/life/2024/07/connections-nyt-today-wordle-wyna-liu.html)
- Bandle: every song hand-picked; MIDI stems built by contributor in 1-3 hours each; trivia by creator's wife. — [Berklee Online](https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/)
- Wordle answer list: ~2,309 words curated from ~13,000; answers fixed in advance; NYT could not change a solution for everyone at once until later. — [Wikipedia](https://en.wikipedia.org/wiki/Wordle), [Slate 2022](https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html)
- Puzzmo: Gage designs games by hand. Procedural generation not discussed. — [Game Developer](https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever)

### Inferences
- For a deterministic puzzle from the local date, generate offline (a build step) a pre-validated bank, then index by date; a pre-screen with a solver rejects ambiguous or trivial puzzles (inference; extends Waffle's generate-then-curate model).
- Use a seeded PRNG over a curated list so all players get the same puzzle without a backend (inference).

### Gaps
- No evidence on Squareword, Nerdle, Globle bank generation. No data on how often procedural dailies ship broken days.

## 7. Audio-specific dailies: mute, headphones, accessibility

### Takeaway
I found no source on mute or accessibility handling for Heardle or Bandle. What is documented: Bandle layers instruments, offers text/visual clues after audio, and shows year/view-count/difficulty up front.

### Cited Findings
- Bandle: lone drum beat first, then bass, piano, guitar, effects, lead vocal by clue 5; up to six audio clues, sixth nudges toward title; optional clues year, genre, YouTube view count; text clue if still unsolved. — [Berklee Online](https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/)
- Berklee article does not mention mute or accessibility options. — same source.

### Inferences
- A non-audio fallback (notation, staff display, text/visual chord symbols) is essential for muted phone play in public (inference; no evidence found about the muted share of players).
- Layered reveal (Bandle) is a pattern for hints that increase clarity per attempt; applicable to showing more chord voicings (inference).

### Gaps
- No data on muted-play rates, Heardle/Bandle accessibility, or Web Audio autoplay restrictions on mobile (separate browser-policy topic, not researched).

## 8. Session length and scale

### Takeaway
Wardle targeted ~3 minutes. Puzzmo targets a few minutes a day. Waffle, Bandle, Globle scale reached 100k-1M+ daily players on solo or tiny teams.

### Cited Findings
- Wardle: "three minutes of your time a day, and that's it." — [Game Developer](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- Gage: not designed for hours on a couch; ~10 hours of fun spread across a year of daily play is enough. — [Game Developer](https://www.gamedeveloper.com/design/puzzmo-co-creator-zach-gage-on-building-newspaper-games-that-can-last-forever)
- Waffle: ~800 players on day 1 (Reddit post), ~430k after press, ~450k daily late 2022, 500k in one day by March; funded by ads; Robinson refused buy offers (several summarised). — [hey.gg](https://www.hey.gg/blog/wafflegame), [PocketGamer.biz](https://www.pocketgamer.biz/interview/82123/puzzle-game-waffle-garners-the-interest-of-amazon-prime/)
- Globle: ~1.3-1.4M daily players at peak per creator Abe Train; one Reddit post made it take off; ads. — [SCMP](https://www.scmp.com/lifestyle/entertainment/article/3174648/how-wordle-alternative-globle-geography-quiz-made-its-world), [Naavik](https://naavik.co/podcast/the-solo-developer-making-seven-figures-from-free-browser-games/)
- Bandle: 100k+ players a day; ~1,500-member Reddit community; creator solo. — [Berklee Online](https://online.berklee.edu/takenote/bandle-creator-johann-levy-on-the-music-quiz-100k-daily-players-love/)
- NYT plays in 2024 (aggregator, low confidence): Wordle 5.3B, Connections 3.3B, Strands 1.3B. — [search results aggregator](https://dinogame.gg/blog/how-many-people-play-wordle-daily/); Fast Company quotes "tens of millions" daily (page unreadable) — [Fast Company](https://www.fastcompany.com/91539885/wordle-statistics-show-why-new-york-times-is-turning-game-into-nbc-tv-show)
- Contexto: created by Nildo Junior, Portuguese Feb 2022, English Sept 2022; unlimited guesses with rank feedback; archive and unlimited mode. Semantle: David Turner, Jan 2022, word2vec similarity scores, UTC reset. Both are open-ended, harder to fit 1-3 minutes. — [Wikipedia: Semantle](https://en.wikipedia.org/wiki/Semantle), [Contexto](https://contexto.ie/)

### Inferences
- Seeding matters: one Reddit post (Globle, Waffle) was the growth event. Plan a launch post/community; no backend needed (inference from Waffle and Globle accounts).
- Contexto/Semantle's open-ended guess loop is a sink for time; a hard cap on attempts keeps to 1-3 minutes (inference).

### Gaps
- No session-length telemetry found for any game; only designer intent. No creator interviews found for Squareword, Contexto, Framed, Costcodle, Tradle, Nerdle, Murdle, Strands, Pinpoint, Quordle.

## Summary of unverified or weak claims for the writer
- Duolingo percentages (21%, 40%) are from secondary blogs only.
- Reset-time counts are from aggregator sites.
- NYT/CNN retention quote, Variety/Rolling Stone, Engadget, Newsweek, Slate-Wardle claims came via WebSearch summaries; CNN, Axios, Fast Company, Variety pages could not be read.
- Connections "four mistakes" rule was not confirmed in a page I read.
