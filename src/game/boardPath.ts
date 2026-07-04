import type { PlayerColor, Token } from '../types';

/**
 * Board geometry for a custom (not pixel-for-pixel classic) Ludo board.
 *
 * The board is a 15x15 grid with a plus-shaped track. The common ring below
 * was derived and verified programmatically (closed loop, every consecutive
 * cell orthogonally adjacent, 4-fold rotational symmetry with entry points
 * exactly 14 cells apart) rather than copied from a reference image, so it
 * has 56 shared cells instead of the 52 many classic boards use. Gameplay
 * (roll-to-move, capture, safe zones, home column, full loop to finish) is
 * unaffected by that difference - only the exact lap length is.
 */
export const BOARD_SIZE = 15;

export type Cell = readonly [row: number, col: number];

export const GLOBAL_PATH: Cell[] = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [6, 6],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7],
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [8, 8],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7],
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0],
  [6, 0],
];

export const RING_LENGTH = GLOBAL_PATH.length; // 56

/** Index into GLOBAL_PATH where each color's tokens enter the common ring. */
export const START_INDEX: Record<PlayerColor, number> = {
  red: 0,
  green: 14,
  yellow: 28,
  blue: 42,
};

/** How many cells of the common ring a token travels before turning into its own home column. */
export const COMMON_STEPS = 53; // local steps 0..52

/** Each color's private final stretch, walked after leaving the common ring. */
export const HOME_COLUMN: Record<PlayerColor, Cell[]> = {
  red: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
  green: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
  yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
  blue: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]],
};

export const HOME_COLUMN_LENGTH = 6;

export const CENTER: Cell = [7, 7];

/** Total local steps from board-entry to reaching the center (exclusive of the yard-exit roll). */
export const TOTAL_LOCAL_STEPS = COMMON_STEPS + HOME_COLUMN_LENGTH; // 59

/** Cells where a token cannot be captured. Every color's start cell, plus one further waypoint per arm. */
export const SAFE_INDICES: number[] = Object.values(START_INDEX).flatMap((start) => [
  start,
  (start + 8) % RING_LENGTH,
]);

export function isSafeIndex(globalIndex: number): boolean {
  return SAFE_INDICES.includes(globalIndex);
}

/** Resting slots (visual only) for the 4 tokens waiting in each color's yard. */
export const YARD_SLOTS: Record<PlayerColor, Cell[]> = {
  red: [[1, 1], [1, 4], [4, 1], [4, 4]],
  green: [[1, 10], [1, 13], [4, 10], [4, 13]],
  yellow: [[10, 10], [10, 13], [13, 10], [13, 13]],
  blue: [[10, 1], [10, 4], [13, 1], [13, 4]],
};

/** Maps a color's own local step (0-indexed, board-relative) to a global ring index. */
export function localStepToGlobalIndex(color: PlayerColor, localStep: number): number {
  return (START_INDEX[color] + localStep) % RING_LENGTH;
}

/** Resolves a local step (0..58) to a board cell, for a token that is on the path or in its home column. */
export function localStepToCell(color: PlayerColor, localStep: number): Cell {
  if (localStep < COMMON_STEPS) {
    return GLOBAL_PATH[localStepToGlobalIndex(color, localStep)];
  }
  const homeStep = localStep - COMMON_STEPS;
  return HOME_COLUMN[color][homeStep];
}

/** Resolves any token's current board cell, for rendering. */
export function tokenCell(token: Token): Cell {
  switch (token.position.zone) {
    case 'yard':
      return YARD_SLOTS[token.color][token.tokenIndex];
    case 'path':
      return GLOBAL_PATH[localStepToGlobalIndex(token.color, token.position.step)];
    case 'home':
      return HOME_COLUMN[token.color][token.position.step];
    case 'finished':
      return CENTER;
  }
}

/** True if a token's current cell is a common-ring cell that is marked safe. */
export function isTokenOnSafeCell(token: Token): boolean {
  if (token.position.zone !== 'path') return false;
  return isSafeIndex(localStepToGlobalIndex(token.color, token.position.step));
}
