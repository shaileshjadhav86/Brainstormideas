import { COLOR_HEX } from '../game/colors';
import type { PlayerColor } from '../types';

interface TokenProps {
  cx: number;
  cy: number;
  radius: number;
  color: PlayerColor;
  clickable: boolean;
  onClick: () => void;
}

export function Token({ cx, cy, radius, color, clickable, onClick }: TokenProps) {
  return (
    <g
      className={clickable ? 'token clickable' : 'token'}
      onClick={clickable ? onClick : undefined}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
    >
      {clickable && <circle cx={cx} cy={cy} r={radius + 5} className="token-pulse" fill="none" />}
      <circle cx={cx} cy={cy} r={radius} fill={COLOR_HEX[color]} stroke="#1f2430" strokeWidth={1.5} />
      <circle cx={cx} cy={cy - radius * 0.3} r={radius * 0.35} fill="rgba(255,255,255,0.55)" />
    </g>
  );
}
