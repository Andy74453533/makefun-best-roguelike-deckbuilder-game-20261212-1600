[![make.fun — best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Andy74453533/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Andy74453533/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Ashen Reliquary — Deck of the Drowned Saint

A complete roguelike deckbuilder in the browser, built for the
[make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

The cathedral drowned a century ago. Its saint did not. You are the Keeper,
climbing 15 flooded floors with a deck built from the relics of the dead:
read each enemy's telegraphed intent, spend 3 energy a turn from a hand of
five, stack Burn / Weak / Vulnerable, and ring the final bell — or join the
drowned choir.

## How to play

- **Mouse:** click a card to play it; if it needs a target and several enemies
  live, click the enemy. Click glowing map nodes to choose your path.
- **Keyboard:** `1`–`9` play cards, `Enter`/`Space` ends the turn, `Esc`
  cancels targeting, `M` mutes the synthesized bell-and-candle sound.
- **Combat:** block resets each turn; Burn ticks at the start of the enemy's
  turn; Vulnerable takes +50% damage; Weak deals −25%. Intents above enemies
  show exactly what they will do next — plan around them.
- **The climb:** a branching map of combat, elites, rests (heal or upgrade a
  card), shops (buy cards/relics, remove a card), events with real choices,
  treasure, and a two-phase boss, **The Drowned Saint**, on floor 15.
- **Deckbuilding:** 30 original cards (attacks, skills, powers; 0–3 and
  X costs; multi-hit, exhaust, draw, energy and heal effects), 9 relics,
  4 potions, card rewards after every fight (pick 1 of 3 or skip), seeded
  runs with the seed always on screen.

## Run it

Static files, no build step, fully offline:

```sh
node serve.ts            # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
```

## Layout

- `game/index.html` — stage, painted cathedral backdrop, all CSS
- `game/src/config.js` — constants and the single run state
- `game/src/random.js` — deterministic seeded RNG (mulberry32)
- `game/src/cards.js` — the 30-card catalogue and upgrade resolution
- `game/src/enemies.js` — bestiary, intents, relics, potions
- `game/src/map.js` — branching 15-floor room map generation
- `game/src/combat.js` — turn engine: energy, block, statuses, powers, rewards
- `game/src/render.js` — DOM rendering, SVG figures and card art, floaters
- `game/src/audio.js` — WebAudio synth (bells, hits, coins; no audio files)
- `game/src/input.js` — keyboard controls
- `game/src/shots.js` — deterministic screenshot staging (`?shot=cover|map|reward|boss`)
- `game/src/main.js` — run orchestration: shops, rests, events, treasure
- `main.ts` / `serve.ts` — make.fun hand-in and the local static server
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — cover (mid-combat), map, reward, and boss renders

## License

MIT — see [LICENSE](LICENSE). All names, art, and sounds are original to this
entry; figures and card art are hand-drawn inline SVG, audio is synthesized.
