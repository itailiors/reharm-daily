# Reharm Daily: product

**What it is.** The front door for the Reharm music games: one daily sheet that lists today's REHARM, CHORD TRENCH, STEPWISE, MEND, WALK, SUB SHEET and WHAT'S PLAYING?, ticks them off from each game's own saved result, keeps a streak, and builds one spoiler-free share card. Also the way into Reharm Lab for practice.

**Who uses it.** Musicians and music students who already play one of the games, arriving from a friend's share link, a game's "back to sheet" strip, or Reharm Lab. Mostly a phone, once a day, often muted on a commute. They want to see what's left today and tap one.

**Job of the screen.** Pick and track. Scan five cards, see which are done, start one in a tap. The hub shows other people's games, so it should step back: strong structure, quiet decoration, each game's cover art as the loudest thing on the page.

**Voice.** Plain, warm, musician to musician. Sentence case. Short. No tracked caps, no "clean sheet" shouting.

**Anti-references.** The Lab's parchment and cobalt (it is its own product, and The Woodshed owns cobalt on cream). Reharm's bottle green and vermilion. BandOfMe brass and espresso. Dark UI with amber glow, handwriting fonts, watercolour washes, rubber-stamp rotations, SaaS cards with soft shadows.

**Constraints.** Vanilla TS, Vite, no backend; reads same-origin localStorage written by the games. 390x844 first, then 1280x800. WCAG AA; colour is never the only signal (every state also has a label or mark). Reduced motion respected. The game bridge strip is skinned by each game through 8 `--bridge-*` variables and stays that way.
