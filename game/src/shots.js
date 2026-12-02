// shots.js — deterministic states for the screenshots (?shot=start|play|end).
// Each shot builds the exact same board, score and words every time, so the
// screenshots are reproducible renders of the real game, never staged by hand.
import { newBoard, mulberry32 } from './board.js';

const PLAY_GRID = [
  // letter, age — 0 fresh, 1 faded, 2 rotten
  [['R', 0], ['O', 1], ['T', 2], ['E', 0], ['S', 1]],
  [['M', 2], ['O', 0], ['L', 1], ['D', 0], ['A', 1]],
  [['F', 0], ['E', 2], ['R', 1], ['N', 0], ['G', 0]],
  [['C', 1], ['A', 0], ['R', 2], ['T', 0], ['S', 1]],
  [['P', 0], ['O', 1], ['I', 2], ['N', 0], ['T', 0]],
];

const PLAY_FOUND = [
  { word: 'MOLD', points: 60, echo: false, rottenCount: 1 },
  { word: 'FERN', points: 40, echo: false, rottenCount: 0 },
  { word: 'CART', points: 55, echo: true, rottenCount: 0 },
  { word: 'SPORE', points: 55, echo: false, rottenCount: 1 },
  { word: 'DUST', points: 30, echo: false, rottenCount: 0 },
];

const END_FOUND = [
  { word: 'COMPOST', points: 210, echo: true, rottenCount: 2 },
  { word: 'ROTTEN', points: 180, echo: false, rottenCount: 1 },
  { word: 'SPORE', points: 150, echo: false, rottenCount: 1 },
  { word: 'MOLDY', points: 120, echo: true, rottenCount: 0 },
  { word: 'FERN', points: 95, echo: false, rottenCount: 0 },
  { word: 'GARDEN', points: 110, echo: false, rottenCount: 1 },
  { word: 'BRIDGE', points: 85, echo: false, rottenCount: 0 },
  { word: 'STONE', points: 70, echo: false, rottenCount: 0 },
  { word: 'PLANT', points: 60, echo: false, rottenCount: 0 },
  { word: 'WINTER', points: 65, echo: true, rottenCount: 0 },
  { word: 'APPLE', points: 55, echo: false, rottenCount: 0 },
  { word: 'DUST', points: 40, echo: false, rottenCount: 0 },
];

/**
 * Put the game into a deterministic screenshot state.
 * @param {string} mode 'start' | 'play' | 'end'
 * @param {number} seed seed for the start board
 * @param {object} ctx { state, renderAll, showStartScreen, hideStartScreen,
 *                       showEndScreen, showMessage }
 */
export function setupShot(mode, seed, ctx) {
  const { state } = ctx;
  if (mode === 'play') {
    state.board = PLAY_GRID.map((row) => row.map(([letter, age]) => ({ letter, age })));
    state.selection = [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }]; // R-O-T, T is rotten
    state.score = 240;
    state.wordsLeft = 7;
    state.found = PLAY_FOUND;
    state.prevLastLetter = 'D';
    state.phase = 'play';
    ctx.hideStartScreen();
    ctx.renderAll();
    ctx.showMessage('MOLD +60 · ROTTEN ×3 on 1 letter — spend rust before it crumbles!', 'good');
  } else if (mode === 'end') {
    state.board = newBoard(mulberry32(seed));
    state.selection = [];
    state.score = 1240;
    state.wordsLeft = 0;
    state.found = END_FOUND;
    state.prevLastLetter = 'T';
    state.phase = 'end';
    ctx.hideStartScreen();
    ctx.renderAll();
    ctx.showEndScreen(state);
  } else {
    // start: the how-to screen over a fresh board
    state.board = newBoard(mulberry32(seed));
    state.selection = [];
    state.score = 0;
    state.wordsLeft = 12;
    state.found = [];
    state.prevLastLetter = null;
    state.phase = 'start';
    ctx.renderAll();
    ctx.showStartScreen();
  }
}
