# CLAWLAKE — 1 giant claw, 24 fish, 12 drops, 90 seconds, 5 prize tiers

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/msgoone/tideline-fishing-v2/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/msgoone/tideline-fishing-v2/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

The lake is a claw machine. A giant arcade claw hangs over a glass tank of
24 fish species in 5 prize tiers, from a 6-coin minnow to the crowned
20 kg Prize Leviathan worth 1,200 coins. You get 12 drops and 90 seconds.
The claw can grab up to 3 fish at once, but grip is rated in kilograms:
overload it and the haul slips on the way up. A living current flips
direction and strength every 15 seconds and the fish ride it, so aim is
timing, not just position. Bank fish in the prize chute, build combos,
fill the 24-species log, and spend coins on grip, claw width and a fish
magnet. Modes: 90s Tank, Daily seed, Free cast. End-of-tank rank S–D,
best score saved, procedural WebAudio, fully offline.

## Play

Open `game/index.html` in a desktop browser. Aim with the mouse or
arrow keys / A–D, drop with SPACE or click, buy upgrades with 1–3,
R restarts, P pauses, M mutes.

## Run the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output folder and writes
`dossier.json` there. Screenshots are staged with `?shot=hero|grab|log|shop`;
`?sim=200` fuzzes 200 greedy tanks.
