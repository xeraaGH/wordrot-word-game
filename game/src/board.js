// board.js — the 5x5 letter grid: building it, aging it, crumbling it, refilling it.
// A tile is { letter, age }: age 0 fresh, 1 faded, 2 rotten. A tile that would
// age past rotten crumbles away at the end of the turn and is replaced from above.
import { drawLetter } from './words.js';

export const ROWS = 5;
export const COLS = 5;
export const AGE_FRESH = 0;
export const AGE_FADED = 1;
export const AGE_ROTTEN = 2;

/** Small deterministic PRNG (mulberry32) so screenshot states are reproducible. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh board: every tile a random letter, age fresh. */
export function newBoard(random) {
  const board = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) row.push({ letter: drawLetter(random), age: AGE_FRESH });
    board.push(row);
  }
  return board;
}

/** True when (r2, c2) touches (r1, c1) — 8 directions, not the same tile. */
export function isAdjacent(r1, c1, r2, c2) {
  if (r1 === r2 && c1 === c2) return false;
  return Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1;
}

/** The word spelled by a path of tiles. */
export function pathWord(board, path) {
  return path.map(({ r, c }) => board[r][c].letter).join('');
}

/** The tiles of a path, with their letters and ages. */
export function pathTiles(board, path) {
  return path.map(({ r, c }) => ({ r, c, letter: board[r][c].letter, age: board[r][c].age }));
}

/**
 * Age every tile one step after a submitted word. Tiles used in the word are
 * spent first (removed), then the rest age; tiles that were already rotten
 * crumble. Returns the list of crumbled positions (for the crumble animation).
 */
export function ageAndCrumble(board, usedPath) {
  const used = new Set(usedPath.map(({ r, c }) => `${r},${c}`));
  const crumbled = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (used.has(`${r},${c}`)) {
        board[r][c] = null; // spent by the word
      } else if (board[r][c]) {
        board[r][c].age += 1;
        if (board[r][c].age > AGE_ROTTEN) {
          crumbled.push({ r, c });
          board[r][c] = null; // rotten: crumbles away
        }
      }
    }
  }
  return crumbled;
}

/**
 * Refill each column from the top: surviving tiles drop down, fresh letters
 * fall in above them. Returns the new tiles (for the drop-in animation).
 */
export function refillBoard(board, random) {
  const fresh = [];
  for (let c = 0; c < COLS; c++) {
    const survivors = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][c]) survivors.push(board[r][c]);
    }
    let r = ROWS - 1;
    for (const tile of survivors) {
      board[r][c] = tile;
      r--;
    }
    while (r >= 0) {
      const tile = { letter: drawLetter(random), age: AGE_FRESH };
      board[r][c] = tile;
      fresh.push({ r, c });
      r--;
    }
  }
  return fresh;
}
