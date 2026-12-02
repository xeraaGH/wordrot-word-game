// scoring.js — points for a word: letter values, the rotten triple, the echo.
// A rotten letter played before it crumbles is worth 3x its letter value.
// Starting a word with the last letter of the previous word earns ECHO +25%.
import { letterValue } from './words.js';

export const ECHO_MULTIPLIER = 1.25;
export const ROTTEN_MULTIPLIER = 3;
export const LONG_WORD_MIN = 6;
export const LONG_WORD_BONUS = 20;

/**
 * Score one submitted word.
 * @param {Array<{letter: string, age: number}>} tiles the tiles of the word
 * @param {string|null} prevLastLetter last letter of the previous word, or null
 * @returns {{ points: number, base: number, rottenCount: number,
 *             echo: boolean, longBonus: number }}
 */
export function scoreWord(tiles, prevLastLetter) {
  let base = 0;
  let rottenCount = 0;
  for (const tile of tiles) {
    let value = letterValue(tile.letter);
    if (tile.age === 2) {
      value *= ROTTEN_MULTIPLIER;
      rottenCount++;
    }
    base += value;
  }
  const longBonus = tiles.length >= LONG_WORD_MIN ? LONG_WORD_BONUS : 0;
  const echo = prevLastLetter !== null && tiles.length > 0 && tiles[0].letter === prevLastLetter;
  let points = base + longBonus;
  if (echo) points = Math.round(points * ECHO_MULTIPLIER);
  return { points, base, rottenCount, echo, longBonus };
}

/** One-line breakdown for the message bar, e.g. "+120 · ROTTEN ×3 · ECHO +25%". */
export function scoreBreakdown(result) {
  const parts = [`+${result.points}`];
  if (result.rottenCount > 0) parts.push(`ROTTEN ×3 on ${result.rottenCount} letter${result.rottenCount > 1 ? 's' : ''}`);
  if (result.longBonus > 0) parts.push(`long word +${result.longBonus}`);
  if (result.echo) parts.push('ECHO +25%');
  return parts.join(' · ');
}

/** Rank titles for the results screen, by final score over a 12-word round. */
export function rankTitle(score) {
  if (score >= 1400) return 'LORD OF DECAY';
  if (score >= 1000) return 'ROT MASTER';
  if (score >= 650) return 'FULLY FESTERING';
  if (score >= 350) return 'MILDLY MOULDY';
  return 'FRESH SPROUT';
}
