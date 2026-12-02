// render.js — everything the player sees: the board tiles, the HUD, messages,
// the points popup, and the start / results overlays. DOM rendering, no canvas.
import { ROWS, COLS } from './board.js';
import { rankTitle } from './scoring.js';

const $ = (id) => document.getElementById(id);

let boardEl;
let tileEls = []; // tileEls[r][c]

export function initRender() {
  boardEl = $('board');
  tileEls = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile age0';
      tile.dataset.r = String(r);
      tile.dataset.c = String(c);
      tile.setAttribute('role', 'gridcell');
      boardEl.appendChild(tile);
      row.push(tile);
    }
    tileEls.push(row);
  }
}

/** Full repaint of the board from state: letters, ages, selection. */
export function renderBoard(state) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = state.board[r][c];
      const el = tileEls[r][c];
      el.textContent = tile ? tile.letter : '';
      el.className = `tile age${tile ? tile.age : 0}`;
      el.disabled = state.phase !== 'play';
    }
  }
  for (const { r, c } of state.selection) {
    tileEls[r][c].classList.add('selected');
  }
}

/** Score, words left, found-words list, current word bar. */
export function renderHud(state) {
  $('score').textContent = String(state.score);
  $('words-left').textContent = String(state.wordsLeft);
  $('found-count').textContent = `${state.found.length} / 12`;

  const word = state.selection.map(({ r, c }) => state.board[r][c].letter).join('');
  const bar = $('current-word');
  if (word === '') {
    bar.innerHTML = '<span class="word-empty">Tap letters to spell a word…</span>';
  } else {
    bar.innerHTML = state.selection
      .map(({ r, c }) => {
        const tile = state.board[r][c];
        const cls = tile.age === 2 ? 'picked-rotten' : 'picked';
        return `<span class="${cls}">${tile.letter}</span>`;
      })
      .join('');
  }

  const list = $('found-list');
  if (state.found.length === 0) {
    list.innerHTML = '<li class="found-empty">No words yet — the board is rotting…</li>';
  } else {
    list.innerHTML = state.found
      .map((f) => `<li><b>${f.word}</b> ${f.points}${f.echo ? ' <span class="echo-tag">ECHO</span>' : ''}${f.rottenCount > 0 ? ' <span class="echo-tag">×3</span>' : ''}</li>`)
      .join('');
  }
}

/** Message bar under the board. kind: '' | 'good' | 'bad'. */
export function showMessage(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

/** Shake the selected tiles: the "not a word" feedback. */
export function shakeSelection(state) {
  for (const { r, c } of state.selection) {
    const el = tileEls[r][c];
    el.classList.remove('shake');
    void el.offsetWidth; // restart the animation
    el.classList.add('shake');
  }
}

/** Play the crumble animation on tiles that rotted away. */
export function animateCrumble(positions) {
  for (const { r, c } of positions) {
    tileEls[r][c].classList.add('crumble');
  }
}

/** Play the drop-in animation on freshly refilled tiles. */
export function animateDropIn(positions) {
  for (const { r, c } of positions) {
    tileEls[r][c].classList.add('drop-in');
  }
}

/** Floating "+points" popup near the board. */
export function showPopup(text) {
  const popup = $('popup');
  const boardRect = boardEl.getBoundingClientRect();
  popup.textContent = text;
  popup.style.left = `${boardRect.left + boardRect.width / 2 - 40}px`;
  popup.style.top = `${boardRect.top + boardRect.height / 2 - 20}px`;
  popup.classList.remove('show');
  void popup.offsetWidth;
  popup.classList.add('show');
}

export function showStartScreen() {
  $('start-screen').classList.remove('hidden');
  $('end-screen').classList.add('hidden');
}

export function hideStartScreen() {
  $('start-screen').classList.add('hidden');
}

/** Fill and show the results screen at the end of a round. */
export function showEndScreen(state) {
  const best = state.found.reduce(
    (top, f) => (f.points > top.points ? f : top),
    { word: '—', points: 0 },
  );
  const rottenSpent = state.found.reduce((n, f) => n + f.rottenCount, 0);
  const echoCount = state.found.filter((f) => f.echo).length;
  $('end-rank').textContent = rankTitle(state.score);
  $('end-score').textContent = String(state.score);
  $('end-words').textContent = `${state.found.length} / 12`;
  $('end-best').textContent = best.word === '—' ? '—' : `${best.word} · ${best.points} pts`;
  $('end-rotten').textContent = String(rottenSpent);
  $('end-echo').textContent = String(echoCount);
  $('end-list').innerHTML = state.found
    .map((f) => `<li><b>${f.word}</b> ${f.points}</li>`)
    .join('');
  $('end-screen').classList.remove('hidden');
}

export function hideEndScreen() {
  $('end-screen').classList.add('hidden');
}
