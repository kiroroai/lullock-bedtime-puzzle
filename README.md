[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/kiroroai/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/kiroroai/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock: a bedtime puzzle that dims you to sleep

Entry for [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) on make.fun.

Seven lanterns hang in a crescent across the night sky, each one turned
away from home. Turn each lantern slowly until it sits true. As each one
settles, the sky dims one step and the room quiets one step. When the
crescent is whole, the session closes on three slow breaths, and the sky
is dark. There is no score, no timer, no fail state and nothing fast:
the whole point is winding down.

## How to play

- **Drag a lantern** to turn it, or pick one with `Tab` and turn it with
  the arrow keys. The turn is capped slow on purpose: a flick never
  hurries a lantern home.
- A lantern settles when it is turned close to true. It glows warm once,
  chimes softly, and the sky dims a step.
- When all seven sit true, breathe with the circle: in for 4 seconds,
  out for 6, three breaths. Then good night.
- **Sound on/off** (top right) quiets the hum and chimes. **Begin again**
  starts a fresh night with the same sky.

## Open it

No install, no network. Serve `game/` with any static server and open
`index.html`, for example:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html`: the page, its buttons and its tokens.
- `game/src/main.js`: the session, phases, the loop, the wiring.
- `game/src/puzzle.js`: the seven lantern fragments and settling.
- `game/src/render.js`: the night sky, the lanterns, the breathing cue.
- `game/src/breath.js`: the closing breathing cue.
- `game/src/audio.js`: the soft hum and chimes, made with oscillators.
- `game/src/input.js`: drag and keyboard turning.
- `game/src/config.js`: the numbers that make it calm.
- `game/src/random.js`: the seeded generator behind the sky.
- `game/src/shots.js`: the staged scenes behind `?shot=`.
- `main.ts`: the hand-in, copies `game/` and `screenshots/` and writes
  `dossier.json`.

## License

MIT. See [LICENSE](LICENSE).
