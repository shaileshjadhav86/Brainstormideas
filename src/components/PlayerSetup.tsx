import { useState } from 'react';
import { PLAYER_COLORS, type Player } from '../types';

const COLOR_LABEL: Record<string, string> = {
  red: 'Red',
  green: 'Green',
  yellow: 'Yellow',
  blue: 'Blue',
};

interface PlayerSetupProps {
  onStart: (players: Player[]) => void;
}

export function PlayerSetup({ onStart }: PlayerSetupProps) {
  const [count, setCount] = useState(4);
  const [names, setNames] = useState<string[]>(['Player 1', 'Player 2', 'Player 3', 'Player 4']);

  function updateName(i: number, value: string) {
    setNames((prev) => prev.map((n, idx) => (idx === i ? value : n)));
  }

  function handleStart() {
    const players: Player[] = PLAYER_COLORS.slice(0, count).map((color, i) => ({
      id: `p${i}-${color}`,
      color,
      name: names[i]?.trim() || `Player ${i + 1}`,
    }));
    onStart(players);
  }

  return (
    <div className="player-setup">
      <h1>Fair Dice Ludo</h1>
      <p className="tagline">Pass-and-play Ludo with dice you can verify, not just trust.</p>

      <div className="setup-field">
        <label htmlFor="player-count">Number of players</label>
        <div className="count-buttons">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              className={n === count ? 'count-btn active' : 'count-btn'}
              onClick={() => setCount(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="setup-field">
        {PLAYER_COLORS.slice(0, count).map((color, i) => (
          <div className={`name-row swatch-${color}`} key={color}>
            <span className="color-dot" aria-hidden />
            <span className="color-label">{COLOR_LABEL[color]}</span>
            <input
              value={names[i]}
              onChange={(e) => updateName(i, e.target.value)}
              placeholder={`Player ${i + 1}`}
              maxLength={20}
            />
          </div>
        ))}
      </div>

      <button type="button" className="start-btn" onClick={handleStart}>
        Start game
      </button>
    </div>
  );
}
