// input.js — mouse/touch clicks on tiles and keyboard play.
// Clicking a tile appends it when it touches the last picked tile; clicking the
// last picked tile undoes it. Typing a letter picks a touching tile with that
// letter. Enter submits, Backspace undoes, Esc clears.
import { isAdjacent } from './board.js';

/**
 * @param {object} hooks
 * @param {(r: number, c: number) => void} hooks.onTileClick
 * @param {() => void} hooks.onSubmit
 * @param {() => void} hooks.onClear
 * @param {() => void} hooks.onUndo
 * @param {(letter: string) => void} hooks.onTypeLetter
 */
export function attachInput(hooks) {
  const boardEl = document.getElementById('board');
  boardEl.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || tile.disabled) return;
    hooks.onTileClick(Number(tile.dataset.r), Number(tile.dataset.c));
  });

  document.getElementById('submit-btn').addEventListener('click', hooks.onSubmit);
  document.getElementById('clear-btn').addEventListener('click', hooks.onClear);

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      hooks.onSubmit();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      hooks.onUndo();
    } else if (event.key === 'Escape') {
      hooks.onClear();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      hooks.onTypeLetter(event.key.toUpperCase());
    }
  });
}

/**
 * Given the board and the current selection, find a tile for a typed letter:
 * the first unused tile touching the last picked tile (or any tile, when the
 * selection is empty) that holds that letter. Scans row by row, so it is stable.
 */
export function findTileForLetter(board, selection, letter) {
  const used = new Set(selection.map(({ r, c }) => `${r},${c}`));
  const last = selection[selection.length - 1];
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (used.has(`${r},${c}`)) continue;
      if (board[r][c].letter !== letter) continue;
      if (!last || isAdjacent(last.r, last.c, r, c)) return { r, c };
    }
  }
  return null;
}
