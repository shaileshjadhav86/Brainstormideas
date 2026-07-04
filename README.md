# Fair Dice Ludo (MVP)

A pass-and-play Ludo web app whose whole point is the dice, not the board: every
roll is generated with a commit-reveal scheme so a player can independently
verify it wasn't chosen after the fact.

## What's here

- **Phase 1 — Core game**: standard Ludo rules (4 tokens/player, roll a 6 to
  exit, capture on landing, safe zones, home column), 2-4 players,
  pass-and-play on one device. `src/game/` holds the board geometry
  (`boardPath.ts`) and rules engine (`gameEngine.ts`); `src/components/Board.tsx`
  renders it as SVG.
- **Phase 2 — Verifiable dice**: `src/fairness/provablyFair.ts` commits to a
  SHA-256 hash before each roll's value is shown, then reveals the seed so
  anyone can recompute the hash and the value and confirm they match. Every
  roll is logged (`GameSession.rollLog`) and viewable via "Verify this roll".
- **Phase 3 — AI roll summary**: `src/ai/generateRollSummary.ts` (stubbed —
  see the comments in that file for the real Anthropic API integration point)
  produces a plain-English, non-reassuring-by-default readout of a session's
  roll distribution vs. the 1/6-per-face expectation.

## Known MVP shortcuts (flagged for a real/production version)

- **Seed generation is client-side.** `provablyFair.ts` runs entirely in the
  browser, so the commit-reveal flow proves the *mechanism* but not real
  security — a modified client could pick a favorable seed. Once real money
  is at stake, this needs a server that generates and commits its own secret
  seed before the client can influence anything (see the comment at the top
  of that file).
- **No backend or persistent storage.** Game state lives only in React state
  for the current browser tab/session. A real launch needs a database for
  `GameSession`/`RollEvent` history and multi-device play.
- **AI summary is mocked.** `generateRollSummary` computes real distribution
  stats but returns a rule-based mock string instead of calling the Anthropic
  API. Swap `callAnthropic` in that file for a real backend call (never call
  the API directly from the browser with a real key).
- **No real-money staking.** Intentionally out of scope for this MVP.

## Development

```bash
npm install
npm run dev      # start the dev server
npm run build    # typecheck + production build
```
