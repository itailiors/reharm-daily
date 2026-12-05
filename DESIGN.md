# Reharm Daily: design (v2, "Daily sheet, redrawn")

Light-touch redesign, approved by Itai 2026-12-05. Keeps the v1 layout (0 of N played card, rounded game boxes), palette (cream paper, cobalt ink, red pen, Northgate dark) and red-pen stamp. Removes what made v1 read as generated. Before/after and mocks: `docs/design-v2/`.

## Changed
- Type: one family, Schibsted Grotesk 400-900 (replaces Kalam, Plus Jakarta Sans, JetBrains Mono). `--font-mono` is an alias; figures use tabular numerals.
- Logo: live-text wordmark "Reharm / Daily" (heavy, tight), masthead shows "Sheet N" + date chip. Favicon, apple-touch icon and og-image redrawn (cobalt bar + cells).
- Removed: paper and brush noise textures, blurred shadows (a flat 2px lip stays), watercolour confetti.
- Copy: sentence case, no all-caps kickers or labels, no middle-dot meta strings in the UI ("Done, 86", "Works muted, partly", "Saved on this device only. No account, no server.").

## Kept
Palette and tokens in `design/tokens.css`; rounded cards, pills and buttons; red-pen stamp and clean-stamp; progress meter; Lab chip (parchment and cobalt in every theme); the 8 `--bridge-*` variables, so each game skins its own strip.

## Unchanged on purpose
Share text (`src/lib/share.ts`) and the `scoreLabel` " · " split: they are a data contract with the games and have tests. The coming-soon stamp art and icon sprite are as before.

## Overlap
Same cream and cobalt family as Reharm Lab and The Woodshed (kept by Itai's choice). The hub is told apart by type, wordmark and copy, not colour.

## Not done
`design/tokens.json`, `brand-bible.md`, `ux-spec.md`, `motion-spec.md`, `design/preview/` still describe v1.
