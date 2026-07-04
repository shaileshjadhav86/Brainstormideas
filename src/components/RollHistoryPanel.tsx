import { COLOR_HEX } from '../game/colors';
import type { GameSession, RollEvent } from '../types';

interface RollHistoryPanelProps {
  session: GameSession;
  onVerify: (roll: RollEvent) => void;
}

export function RollHistoryPanel({ session, onVerify }: RollHistoryPanelProps) {
  const rolls = [...session.rollLog].reverse();
  const playerById = new Map(session.players.map((p) => [p.id, p]));

  return (
    <div className="roll-history">
      <h3>Roll history</h3>
      {rolls.length === 0 && <p className="hint">No rolls yet.</p>}
      <ul>
        {rolls.map((roll) => {
          const player = playerById.get(roll.playerId);
          return (
            <li key={roll.id}>
              <span className="roll-dot" style={{ background: player ? COLOR_HEX[player.color] : '#999' }} />
              <span className="roll-player">{player?.name ?? 'Unknown'}</span>
              <span className="roll-value">rolled {roll.value}</span>
              <button type="button" className="link-btn small" onClick={() => onVerify(roll)}>
                verify
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
