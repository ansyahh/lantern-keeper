# Lantern Keeper

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ansyahh/lantern-keeper/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ansyahh/lantern-keeper/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A one-room point-and-click adventure, built for the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

The great lamp has gone dark, and a storm is coming in off the bay. You are
Pip, apprentice to Old Bram, keeper of the Emberwick lighthouse. Talk to Bram,
find the brass key in his coat, unlock the sea-chest for the oil, fill the
lamp, and strike a match — before the ships come in.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server — `node serve.ts` serves it at http://localhost:8080). No network, no
build step, no libraries: the whole game is plain HTML, CSS-free canvas art,
and vanilla JavaScript with WebAudio bleeps.

- **Click the floor** to walk there. Pip walks to whatever you click.
- **Click a glowing thing** to use it: Bram, the coat, the sea-chest, the
  hanging lamp, the mantel, the window, the fire, the rug, the storm door.
- **Click an item in your satchel**, then a thing, to try the item on it.
  Wrong pairs are answered in-story, not with a shrug.
- **Click the dialogue bar** (or press Space) to turn its pages. Bram
  remembers what you have done — his lines change as the lamp-lighting chain
  moves along.

The chain: talk to Bram → brass key (coat pocket) → oil can (sea-chest) →
fill the lamp → matchbox (mantel) → light the lamp. Dawn breaks, the ships
are safe.

## Files

- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config.js` (layout and palette), `state.js` (what has happened),
  `dialogue.js` (every line), `world.js` (the rules), `paint.js` (the
  picture), `walk.js` (Pip's feet), `input.js` (clicks), `audio.js` (sounds),
  `shots.js` (the three staged screenshots), `main.js` (the loop).
- `screenshots/` — three real renders of the game in a browser: the title,
  mid-game at the open chest, and the lamp lit at dawn.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — a tiny static server for playing locally.

## License

MIT — see [LICENSE](LICENSE).
