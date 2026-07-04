import { COLOR_HEX } from '../game/colors';
import type { GameSession } from '../types';

interface DiceControlProps {
  session: GameSession;
  isRolling: boolean;
  hasMovableTokens: boolean;
  onRoll: () => void;
  onVerifyLast: () => void;
}

export function DiceControl({ session, isRolling, hasMovableTokens, onRoll, onVerifyLast }: DiceControlProps) {
  const player = session.players[session.currentPlayerIndex];
  const lastRoll = session.rollLog[session.rollLog.length - 1] ?? null;
  const awaitingMove = Boolean(session.pendingRoll);

  return (
    <div className="dice-control">
      <div className="turn-indicator" style={{ borderColor: COLOR_HEX[player.color] }}>
        <span className="turn-dot" style={{ background: COLOR_HEX[player.color] }} />
        <strong>{player.name}'s turn</strong>
      </div>

      <div className="die-face" style={{ borderColor: COLOR_HEX[player.color] }}>
        {session.pendingRoll ? session.pendingRoll.value : isRolling ? '…' : '?'}
      </div>

      <button type="button" className="roll-btn" onClick={onRoll} disabled={isRolling || awaitingMove || Boolean(session.winner)}>
        {isRolling ? 'Rolling…' : awaitingMove ? 'Move a token' : 'Roll dice'}
      </button>

      {awaitingMove && (
        <p className="hint">
          {hasMovableTokens ? 'Tap a highlighted token to move it.' : 'No legal move — this should not happen.'}
        </p>
      )}

      {lastRoll && (
        <button type="button" className="link-btn" onClick={onVerifyLast}>
          Verify this roll
        </button>
      )}
    </div>
  );
}
