import type { GameSession, Player, PlayerColor, RollEvent, Token, TokenPosition } from '../types';
import { COMMON_STEPS, TOTAL_LOCAL_STEPS, isSafeIndex, localStepToGlobalIndex } from './boardPath';

export function createSession(id: string, players: Player[]): GameSession {
  const tokens: Token[] = players.flatMap((player) =>
    ([0, 1, 2, 3] as const).map((tokenIndex) => ({
      id: `${player.id}-t${tokenIndex}`,
      color: player.color,
      tokenIndex,
      position: { zone: 'yard' } as TokenPosition,
    })),
  );

  return {
    id,
    players,
    rollLog: [],
    tokens,
    currentPlayerIndex: 0,
    winner: null,
    startedAt: Date.now(),
    endedAt: null,
    pendingRoll: null,
    consecutiveSixes: 0,
  };
}

export function currentPlayer(session: GameSession): Player {
  return session.players[session.currentPlayerIndex];
}

function tokenLocalStep(token: Token): number {
  if (token.position.zone === 'path') return token.position.step;
  if (token.position.zone === 'home') return COMMON_STEPS + token.position.step;
  if (token.position.zone === 'finished') return TOTAL_LOCAL_STEPS;
  return -1; // yard
}

function stepToPosition(localStep: number): TokenPosition {
  if (localStep >= TOTAL_LOCAL_STEPS) return { zone: 'finished' };
  if (localStep >= COMMON_STEPS) return { zone: 'home', step: localStep - COMMON_STEPS };
  return { zone: 'path', step: localStep };
}

/** Tokens belonging to the current player that this roll value can legally move. */
export function getMovableTokenIds(session: GameSession, rollValue: number): string[] {
  const player = currentPlayer(session);
  const myTokens = session.tokens.filter((t) => t.color === player.color);

  return myTokens
    .filter((token) => {
      if (token.position.zone === 'finished') return false;
      if (token.position.zone === 'yard') return rollValue === 6;
      const nextStep = tokenLocalStep(token) + rollValue;
      return nextStep <= TOTAL_LOCAL_STEPS;
    })
    .map((t) => t.id);
}

export interface MoveResult {
  session: GameSession;
  capturedTokenIds: string[];
  finished: boolean;
  wonGame: boolean;
  extraTurn: boolean;
}

/** Applies the currently-pending roll by moving one of the current player's tokens. */
export function applyMove(session: GameSession, tokenId: string): MoveResult {
  const roll = session.pendingRoll;
  if (!roll) throw new Error('No pending roll to apply');

  const token = session.tokens.find((t) => t.id === tokenId);
  if (!token) throw new Error(`Unknown token ${tokenId}`);

  const fromStep = tokenLocalStep(token);
  const toStep = fromStep === -1 ? 0 : fromStep + roll.value;
  if (toStep > TOTAL_LOCAL_STEPS) throw new Error('Move overshoots home');

  const newPosition = stepToPosition(toStep);
  const capturedTokenIds: string[] = [];

  let tokens = session.tokens.map((t) => (t.id === tokenId ? { ...t, position: newPosition } : t));

  if (newPosition.zone === 'path') {
    const globalIndex = localStepToGlobalIndex(token.color, newPosition.step);
    if (!isSafeIndex(globalIndex)) {
      tokens = tokens.map((t) => {
        if (t.id === tokenId || t.color === token.color || t.position.zone !== 'path') return t;
        const otherGlobalIndex = localStepToGlobalIndex(t.color, t.position.step);
        if (otherGlobalIndex === globalIndex) {
          capturedTokenIds.push(t.id);
          return { ...t, position: { zone: 'yard' } as TokenPosition };
        }
        return t;
      });
    }
  }

  const finished = newPosition.zone === 'finished';
  const player = currentPlayer(session);
  const wonGame = finished && tokens.filter((t) => t.color === player.color).every((t) => t.position.zone === 'finished');

  const extraTurn = roll.value === 6 || capturedTokenIds.length > 0;
  const nextPlayerIndex = extraTurn ? session.currentPlayerIndex : (session.currentPlayerIndex + 1) % session.players.length;

  const newSession: GameSession = {
    ...session,
    tokens,
    pendingRoll: null,
    currentPlayerIndex: nextPlayerIndex,
    winner: wonGame ? player.id : session.winner,
    endedAt: wonGame ? Date.now() : session.endedAt,
    consecutiveSixes: extraTurn && roll.value === 6 ? session.consecutiveSixes : 0,
  };

  return { session: newSession, capturedTokenIds, finished, wonGame, extraTurn };
}

/**
 * Records a resolved roll against the session. If there is no legal move for it (or the
 * player has now rolled three 6s in a row), the turn passes immediately with no pendingRoll.
 */
export function applyRoll(session: GameSession, roll: RollEvent): GameSession {
  const consecutiveSixes = roll.value === 6 ? session.consecutiveSixes + 1 : 0;
  const rollLog = [...session.rollLog, roll];

  if (consecutiveSixes >= 3) {
    return {
      ...session,
      rollLog,
      pendingRoll: null,
      consecutiveSixes: 0,
      currentPlayerIndex: (session.currentPlayerIndex + 1) % session.players.length,
    };
  }

  const movable = getMovableTokenIds({ ...session, rollLog }, roll.value);
  if (movable.length === 0) {
    const extraTurn = roll.value === 6;
    return {
      ...session,
      rollLog,
      pendingRoll: null,
      consecutiveSixes,
      currentPlayerIndex: extraTurn ? session.currentPlayerIndex : (session.currentPlayerIndex + 1) % session.players.length,
    };
  }

  return { ...session, rollLog, pendingRoll: roll, consecutiveSixes };
}

export function playerRollDistribution(session: GameSession, playerId: string): Record<number, number> {
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const roll of session.rollLog) {
    if (roll.playerId === playerId) counts[roll.value] += 1;
  }
  return counts;
}

export function colorForPlayer(session: GameSession, playerId: string): PlayerColor {
  const player = session.players.find((p) => p.id === playerId);
  if (!player) throw new Error(`Unknown player ${playerId}`);
  return player.color;
}
