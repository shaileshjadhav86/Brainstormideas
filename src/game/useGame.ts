import { useCallback, useMemo, useState } from 'react';
import type { GameSession, Player, RollEvent } from '../types';
import { rollDice } from '../fairness/provablyFair';
import { applyMove, applyRoll, createSession, currentPlayer, getMovableTokenIds, type MoveResult } from './gameEngine';

export interface UseGame {
  session: GameSession | null;
  movableTokenIds: string[];
  startGame: (players: Player[]) => void;
  roll: () => Promise<RollEvent | null>;
  move: (tokenId: string) => MoveResult | null;
  isRolling: boolean;
}

export function useGame(): UseGame {
  const [session, setSession] = useState<GameSession | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  const startGame = useCallback((players: Player[]) => {
    setSession(createSession(`game-${Date.now()}`, players));
  }, []);

  const roll = useCallback(async (): Promise<RollEvent | null> => {
    if (!session || session.pendingRoll || session.winner) return null;
    setIsRolling(true);
    try {
      const player = currentPlayer(session);
      const nonce = session.rollLog.length;
      const rollEvent = await rollDice(session.id, player.id, nonce);
      setSession((prev) => (prev ? applyRoll(prev, rollEvent) : prev));
      return rollEvent;
    } finally {
      setIsRolling(false);
    }
  }, [session]);

  const move = useCallback(
    (tokenId: string): MoveResult | null => {
      if (!session || !session.pendingRoll) return null;
      const result = applyMove(session, tokenId);
      setSession(result.session);
      return result;
    },
    [session],
  );

  const movableTokenIds = useMemo(() => {
    if (!session || !session.pendingRoll) return [];
    return getMovableTokenIds(session, session.pendingRoll.value);
  }, [session]);

  return { session, movableTokenIds, startGame, roll, move, isRolling };
}
