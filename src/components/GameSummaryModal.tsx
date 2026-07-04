import { useEffect, useMemo, useState } from 'react';
import { generateRollSummary } from '../ai/generateRollSummary';
import { COLOR_HEX } from '../game/colors';
import type { GameSession, RollEvent } from '../types';

interface GameSummaryModalProps {
  session: GameSession;
  onClose: () => void;
}

const ALL = 'all';

export function GameSummaryModal({ session, onClose }: GameSummaryModalProps) {
  const [selected, setSelected] = useState<string>(ALL);
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const filteredLog: RollEvent[] = useMemo(
    () => (selected === ALL ? session.rollLog : session.rollLog.filter((r) => r.playerId === selected)),
    [selected, session.rollLog],
  );

  const counts = useMemo(() => {
    const c: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (const roll of filteredLog) c[roll.value] += 1;
    return c;
  }, [filteredLog]);

  const total = filteredLog.length;
  const expected = total / 6;
  const maxCount = Math.max(1, ...Object.values(counts));

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    generateRollSummary(filteredLog).then((text) => {
      if (!cancelled) {
        setSummary(text);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [filteredLog]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Session roll summary</h2>

        <div className="setup-field">
          <label htmlFor="summary-player">Show rolls for</label>
          <select id="summary-player" value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value={ALL}>All players ({session.rollLog.length} rolls)</option>
            {session.players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({session.rollLog.filter((r) => r.playerId === p.id).length} rolls)
              </option>
            ))}
          </select>
        </div>

        <div className="distribution">
          {([1, 2, 3, 4, 5, 6] as const).map((face) => (
            <div className="dist-row" key={face}>
              <span className="dist-face">{face}</span>
              <div className="dist-bar-track">
                <div className="dist-bar" style={{ width: `${(counts[face] / maxCount) * 100}%` }} />
              </div>
              <span className="dist-count">{counts[face]}</span>
            </div>
          ))}
          <p className="hint">
            {total} rolls total — a fair die would land on each face about {expected.toFixed(1)} times.
          </p>
        </div>

        <div className="ai-summary">
          <h3>What the rolls say</h3>
          {loading ? <p className="hint">Analyzing…</p> : <p>{summary}</p>}
        </div>

        {session.winner && (
          <p className="hint">
            Winner: {session.players.find((p) => p.id === session.winner)?.name ?? 'Unknown'}
            {' — '}
            <span style={{ color: COLOR_HEX[session.players.find((p) => p.id === session.winner)!.color] }}>●</span>
          </p>
        )}

        <button type="button" className="close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
