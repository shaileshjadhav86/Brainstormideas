export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export const PLAYER_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export interface Player {
  id: string;
  color: PlayerColor;
  name: string;
}

/** A token's position on the board, in that player's own local coordinate frame. */
export type TokenPosition =
  | { zone: 'yard' }
  | { zone: 'path'; step: number } // 0..52, index into that player's local common-path window
  | { zone: 'home'; step: number } // 0..5, index into that player's private home column
  | { zone: 'finished' };

export interface Token {
  id: string;
  color: PlayerColor;
  tokenIndex: 0 | 1 | 2 | 3;
  position: TokenPosition;
}

/**
 * One provably-fair dice roll.
 * commitHash = sha256(seed + ":" + nonce), shown to the player BEFORE the roll is resolved.
 * value is derived deterministically from the seed (see fairness/provablyFair.ts).
 */
export interface RollEvent {
  id: string;
  gameId: string;
  playerId: string;
  seed: string;
  nonce: number;
  commitHash: string;
  value: number; // 1-6
  timestamp: number;
}

export interface GameSession {
  id: string;
  players: Player[];
  rollLog: RollEvent[];
  tokens: Token[];
  currentPlayerIndex: number;
  winner: string | null; // playerId of the player who got all 4 tokens home first
  startedAt: number;
  endedAt: number | null;
  /** Player must move using this already-committed-and-revealed roll before rolling again. */
  pendingRoll: RollEvent | null;
  /** Consecutive 6s rolled this turn (three 6s in a row forfeits the turn in standard rules). */
  consecutiveSixes: number;
}
