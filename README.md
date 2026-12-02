# WORDROT — letters that rot

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xeraaGH/wordrot-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xeraaGH/wordrot-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game where the letters rot. Spell words from a 5×5 grid of touching
tiles — but after every word you play, *every* letter on the board ages one
step: fresh → faded → rotten. Rotten letters crumble away at the end of the
turn. Play a rotten letter before it crumbles and it scores **triple**. Chain
words with the ECHO bonus (+25%) by starting with the last letter of your
previous word. One round is 12 words.

Built for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## Play

Serve `game/` with any static server and open it in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Click tiles (or just type letters) to spell a word of 3+ letters, Enter to
submit, Backspace to undo a letter, Esc to clear. No libraries, no network —
plain DOM and vanilla JavaScript, with a hand-written word list.

## The twist, in one line

The board itself is the timer: every word you play ages every letter, so
the good letters rot while you think — spend the rust before it crumbles.

## Layout

```
game/
  index.html        the page: board, word bar, how-to panel, legend
  styles.css        the compost palette: fresh green, faded amber, rotten rust
  src/main.js       boot + game loop (12-word rounds)
  src/words.js      word list + validation + letter values + letter bag
  src/board.js      grid, aging, crumble, refill (seeded, deterministic)
  src/scoring.js    points, rotten triple, ECHO bonus, rank titles
  src/render.js     DOM rendering, messages, popups, overlays
  src/input.js      mouse + keyboard input
  src/shots.js      deterministic ?shot=start|play|end states for screenshots
main.ts             hands game/ + screenshots/ in as dossier.json
serve.ts            tiny local static server for game/
shots.json          the three screenshot states
screenshots/       1-start.png (cover), 2-play.png, 3-end.png
```

## Screenshots

Deterministic states, rendered from the real game in a headless browser:

- `?shot=start` — the how-to screen with the rules and the rot twist
- `?shot=play` — mid-round: aged and rotten tiles, a word half-built, score
- `?shot=end` — the results screen: score, best word, rank title
