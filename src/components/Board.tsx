import { useMemo } from 'react';
import {
  BOARD_SIZE,
  GLOBAL_PATH,
  HOME_COLUMN,
  SAFE_INDICES,
  YARD_SLOTS,
  tokenCell,
} from '../game/boardPath';
import { COLOR_HEX, COLOR_TINT } from '../game/colors';
import type { PlayerColor, Token as TokenModel } from '../types';
import { Token } from './Token';

const CELL = 36;
const BOARD_PX = BOARD_SIZE * CELL;

function cellCenter(row: number, col: number): [number, number] {
  return [col * CELL + CELL / 2, row * CELL + CELL / 2];
}

// [row, col] of each yard's top-left corner, in grid cells.
const YARD_ORIGIN: Record<PlayerColor, [number, number]> = {
  red: [0, 0],
  green: [0, 9],
  yellow: [9, 9],
  blue: [9, 0],
};

interface BoardProps {
  tokens: TokenModel[];
  movableTokenIds: string[];
  onTokenClick: (tokenId: string) => void;
}

export function Board({ tokens, movableTokenIds, onTokenClick }: BoardProps) {
  const clusters = useMemo(() => {
    const groups = new Map<string, TokenModel[]>();
    for (const token of tokens) {
      const [row, col] = tokenCell(token);
      const key = `${row},${col}`;
      const group = groups.get(key) ?? [];
      group.push(token);
      groups.set(key, group);
    }
    return groups;
  }, [tokens]);

  function positionsFor(token: TokenModel): [number, number] {
    const [row, col] = tokenCell(token);
    const [cx, cy] = cellCenter(row, col);
    if (token.position.zone === 'yard') return [cx, cy];

    const key = `${row},${col}`;
    const group = clusters.get(key) ?? [token];
    if (group.length === 1) return [cx, cy];

    const idx = group.findIndex((t) => t.id === token.id);
    const angle = (2 * Math.PI * idx) / group.length;
    const r = CELL * 0.2;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  }

  const movableSet = new Set(movableTokenIds);

  return (
    <svg
      viewBox={`0 0 ${BOARD_PX} ${BOARD_PX}`}
      className="board-svg"
      role="img"
      aria-label="Ludo board"
    >
      <rect x={0} y={0} width={BOARD_PX} height={BOARD_PX} rx={12} fill="#ffffff" stroke="#d8dce3" />

      {(Object.keys(YARD_ORIGIN) as PlayerColor[]).map((color) => {
        const [gr, gc] = YARD_ORIGIN[color];
        return (
          <g key={color}>
            <rect
              x={gc * CELL + 4}
              y={gr * CELL + 4}
              width={CELL * 6 - 8}
              height={CELL * 6 - 8}
              rx={16}
              fill={COLOR_TINT[color]}
              stroke={COLOR_HEX[color]}
              strokeWidth={2}
            />
            {YARD_SLOTS[color].map(([row, col], i) => {
              const [cx, cy] = cellCenter(row, col);
              return <circle key={i} cx={cx} cy={cy} r={CELL * 0.32} fill="#ffffff" stroke={COLOR_HEX[color]} strokeWidth={1.5} />;
            })}
          </g>
        );
      })}

      {GLOBAL_PATH.map(([row, col], i) => {
        const [cx, cy] = cellCenter(row, col);
        const safe = SAFE_INDICES.includes(i);
        return (
          <g key={`ring-${i}`}>
            <rect
              x={col * CELL + 1}
              y={row * CELL + 1}
              width={CELL - 2}
              height={CELL - 2}
              fill={safe ? '#fff8e1' : '#f7f8fa'}
              stroke="#d8dce3"
            />
            {safe && (
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize={14} fill="#c99a1e">
                ★
              </text>
            )}
          </g>
        );
      })}

      {(Object.keys(HOME_COLUMN) as PlayerColor[]).map((color) =>
        HOME_COLUMN[color].map(([row, col], i) => (
          <rect
            key={`${color}-home-${i}`}
            x={col * CELL + 1}
            y={row * CELL + 1}
            width={CELL - 2}
            height={CELL - 2}
            fill={COLOR_TINT[color]}
            stroke={COLOR_HEX[color]}
          />
        )),
      )}

      <rect
        x={6 * CELL + 1}
        y={6 * CELL + 1}
        width={CELL * 3 - 2}
        height={CELL * 3 - 2}
        fill="#eef0f4"
        stroke="#d8dce3"
      />
      <polygon points={`${6 * CELL},${6 * CELL} ${7.5 * CELL},${7.5 * CELL} ${6 * CELL},${9 * CELL}`} fill={COLOR_HEX.red} opacity={0.85} />
      <polygon points={`${6 * CELL},${6 * CELL} ${7.5 * CELL},${7.5 * CELL} ${9 * CELL},${6 * CELL}`} fill={COLOR_HEX.green} opacity={0.85} />
      <polygon points={`${9 * CELL},${6 * CELL} ${7.5 * CELL},${7.5 * CELL} ${9 * CELL},${9 * CELL}`} fill={COLOR_HEX.yellow} opacity={0.85} />
      <polygon points={`${6 * CELL},${9 * CELL} ${7.5 * CELL},${7.5 * CELL} ${9 * CELL},${9 * CELL}`} fill={COLOR_HEX.blue} opacity={0.85} />

      {tokens.map((token) => {
        const [cx, cy] = positionsFor(token);
        return (
          <Token
            key={token.id}
            cx={cx}
            cy={cy}
            radius={CELL * 0.34}
            color={token.color}
            clickable={movableSet.has(token.id)}
            onClick={() => onTokenClick(token.id)}
          />
        );
      })}
    </svg>
  );
}
