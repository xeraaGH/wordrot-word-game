// main.js — boot and the game loop for WORDROT.
// One round is 12 submitted words. After every valid word the whole board ages
// one step, rotten tiles crumble, and fresh letters drop in from the top.
import {
  newBoard, ageAndCrumble, refillBoard, isAdjacent, pathWord, pathTiles,
} from './board.js';
import { isWord } from './words.js';
import { scoreWord, scoreBreakdown } from './scoring.js';
import {
  initRender, renderBoard, renderHud, showMessage, shakeSelection,
  animateCrumble, animateDropIn, showPopup,
  showStartScreen, hideStartScreen, showEndScreen, hideEndScreen,
} from './render.js';
import { attachInput, findTileForLetter } from './input.js';
import { setupShot } from './shots.js';

export const WORDS_PER_ROUND = 12;

const state = {
  board: [],
  selection: [],
  score: 0,
  wordsLeft: WORDS_PER_ROUND,
  found: [],
  prevLastLetter: null,
  phase: 'start', // 'start' | 'play' | 'end'
  busy: false, // true while the crumble/refill animation runs
};

let audioCtx = null;

/** Tiny WebAudio beep, generated in code — no audio files. */
function beep(freq, ms = 90, type = 'sine') {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch {
    // Sound is garnish: a browser without audio still plays fine.
  }
}

function renderAll() {
  renderBoard(state);
  renderHud(state);
}

function newRound() {
  state.board = newBoard(Math.random);
  state.selection = [];
  state.score = 0;
  state.wordsLeft = WORDS_PER_ROUND;
  state.found = [];
  state.prevLastLetter = null;
  state.busy = false;
  state.phase = 'play';
  renderAll();
  showMessage('Fresh board — 12 words. Spend the rust before it crumbles!');
}

function startRound() {
  hideStartScreen();
  newRound();
}

function pickTile(r, c) {
  if (state.phase !== 'play' || state.busy) return;
  const last = state.selection[state.selection.length - 1];
  if (last && last.r === r && last.c === c) {
    state.selection.pop(); // clicking the last tile undoes it
  } else if (state.selection.some((t) => t.r === r && t.c === c)) {
    return; // already used in this word
  } else if (!last || isAdjacent(last.r, last.c, r, c)) {
    state.selection.push({ r, c });
    beep(520, 40);
  } else {
    showMessage('That tile does not touch your word — pick a neighbour.');
  }
  renderAll();
}

function typeLetter(letter) {
  if (state.phase !== 'play' || state.busy) return;
  const tile = findTileForLetter(state.board, state.selection, letter);
  if (tile) {
    state.selection.push(tile);
    beep(520, 40);
    renderAll();
  } else {
    showMessage(`No touching "${letter}" on the board.`);
  }
}

function undoPick() {
  if (state.busy) return;
  state.selection.pop();
  renderAll();
}

function clearPick() {
  if (state.busy) return;
  state.selection = [];
  renderAll();
}

function submitWord() {
  if (state.phase !== 'play' || state.busy) return;
  const word = pathWord(state.board, state.selection);
  if (word.length < 3) {
    showMessage('3 letters or more — keep spelling.');
    return;
  }
  if (!isWord(word)) {
    shakeSelection(state);
    showMessage(`"${word}" is not a word — try again.`, 'bad');
    beep(150, 160, 'sawtooth');
    return;
  }

  const tiles = pathTiles(state.board, state.selection);
  const result = scoreWord(tiles, state.prevLastLetter);
  state.score += result.points;
  state.found.push({
    word, points: result.points, echo: result.echo, rottenCount: result.rottenCount,
  });
  state.wordsLeft -= 1;
  state.prevLastLetter = word[word.length - 1];
  showPopup(`+${result.points}`);
  showMessage(`${word} ${scoreBreakdown(result)}`, 'good');
  beep(660, 90);
  setTimeout(() => beep(880, 110), 90);

  // The word's tiles and the rotten ones crumble, then fresh letters drop in.
  const spent = [...state.selection];
  const crumbled = ageAndCrumble(state.board, spent);
  state.busy = true;
  animateCrumble([...spent, ...crumbled]);
  state.selection = [];
  renderHud(state);
  setTimeout(() => {
    const fresh = refillBoard(state.board, Math.random);
    state.busy = false;
    renderAll();
    animateDropIn(fresh);
    if (state.wordsLeft <= 0) {
      state.phase = 'end';
      setTimeout(() => showEndScreen(state), 450);
    }
  }, 450);
}

function boot() {
  initRender();
  attachInput({
    onTileClick: pickTile,
    onSubmit: submitWord,
    onClear: clearPick,
    onUndo: undoPick,
    onTypeLetter: typeLetter,
  });
  document.getElementById('start-btn').addEventListener('click', startRound);
  document.getElementById('again-btn').addEventListener('click', () => {
    hideEndScreen();
    newRound();
  });

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') ?? 1) || 1;
  if (shot === 'start' || shot === 'play' || shot === 'end') {
    setupShot(shot, seed, {
      state,
      renderAll,
      showStartScreen,
      hideStartScreen,
      showEndScreen,
      showMessage,
    });
  } else {
    newRound();
    state.phase = 'start';
    renderBoard(state);
    showStartScreen();
  }
}

boot();
