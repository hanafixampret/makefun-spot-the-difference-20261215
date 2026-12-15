# Twin Reef — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hanafixampret/makefun-spot-the-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hanafixampret/makefun-spot-the-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A bright tropical lagoon, drawn twice. Twin Reef is a spot-the-difference game
for the desktop browser: two near-identical reef scenes sit side by side and
seven differences hide in each pair — a flag that changed colour, a fish that
lost a stripe, a starfish that vanished. Find all seven before the tide clock
runs out.

Entry for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## How to play

- Click a difference on either picture to mark it. Found differences get a
  green ring on both panels, and the counter tracks how many remain.
- Four reefs to clear: Shallow Reef, Turtle Cove, Sunken Arch and Deep Garden.
  Each has 7 differences, and they get subtler as you dive deeper.
- Wrong clicks cost 5 seconds and one of five hearts. Lose all five, or let
  the timer run out, and the dive ends.
- Chain quick finds to build a combo multiplier. Three hints per reef ring
  the area of a remaining difference, at a score cost.
- Toggle the magnifier (Z) to inspect the reef up close, pause with P, and
  earn up to three stars per reef on the level map.
- Keyboard play: arrow keys move the aiming reticle, Enter or Space marks a
  spot, Tab switches panel, H asks for a hint.

## Running it

The game is static files under `game/` with no build step and no network
requests. Serve that folder with any static HTTP server and open
`game/index.html` in a desktop browser. `main.ts` at the repository root is
the make.fun hand-in program: it copies `game/` and `screenshots/` to
`/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` there.
