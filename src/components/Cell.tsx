import React, { memo } from 'react';
import { Cell as CellType } from '../types';
import { CELL_COLORS, CELL_GLOW } from '../utils/terrain';
import { getCongestionColor } from '../utils/colors';

interface CellProps {
  cell: CellType;
  cellSize: number;
  isHovered: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

const CellComponent: React.FC<CellProps> = ({
  cell,
  cellSize,
  isHovered,
  onClick,
  onMouseEnter,
  onMouseLeave,
}) => {
  const baseColor = CELL_COLORS[cell.type];
  const glow = CELL_GLOW[cell.type];

  let backgroundColor = baseColor;
  let opacity = 1;

  if (cell.isPath) {
    backgroundColor = '#00f3ff';
    opacity = 0.9;
  } else if (cell.isExplored) {
    backgroundColor = '#bc13fe';
    opacity = 0.4;
  } else if (cell.isVisited) {
    backgroundColor = '#0aff0a';
    opacity = 0.3;
  }

  if (cell.congestion > 0 && !cell.isPath && !cell.isExplored) {
    backgroundColor = getCongestionColor(cell.congestion);
    opacity = 0.3 + cell.congestion * 0.5;
  }

  const style: React.CSSProperties = {
    width: cellSize,
    height: cellSize,
    backgroundColor,
    opacity,
    border: isHovered ? '1px solid rgba(255,255,255,0.5)' : '1px solid rgba(255,255,255,0.03)',
    boxShadow: cell.isPath ? `0 0 8px ${backgroundColor}` : glow ? glow : 'none',
    transition: 'all 0.15s ease-out',
    cursor: 'pointer',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: Math.max(8, cellSize * 0.4),
  };

  const getIcon = () => {
    switch (cell.type) {
      case 'traffic-light': return '🚦';
      case 'flyover': return '🌉';
      case 'tunnel': return '🚇';
      case 'water': return '💧';
      case 'park': return '🌳';
      case 'accident': return '⚠️';
      case 'construction': return '🚧';
      case 'start': return '📍';
      case 'end': return '🎯';
      case 'disaster': return '🔥';
      case 'crowd': return '👥';
      default: return null;
    }
  };

  return (
    <div
      style={style}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="grid-cell"
    >
      {getIcon()}
      {cell.elevation > 0 && (
        <div
          className="absolute inset-0 flex items-center justify-center text-[6px] text-white/30"
          style={{ fontSize: Math.max(6, cellSize * 0.25) }}
        >
          {cell.elevation}
        </div>
      )}
    </div>
  );
};

export const Cell = memo(CellComponent);

