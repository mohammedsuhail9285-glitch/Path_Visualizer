import React from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { CELL_COLORS } from '../utils/terrain';

const Minimap: React.FC = () => {
  const { grid, agents, startPos, endPos } = useStore();

  const scale = 4;
  const width = (grid[0]?.length || 0) * scale;
  const height = (grid.length || 0) * scale;

  return (
    <motion.div
      className="glass-panel p-3"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
        Minimap
      </h3>
      <div
        className="relative bg-dark-900 rounded overflow-hidden"
        style={{ width, height }}
      >
        <svg width={width} height={height}>
          {grid.map((row, y) =>
            row.map((cell, x) => {
              if (cell.type === 'road') return null;
              return (
                <rect
                  key={`${x}-${y}`}
                  x={x * scale}
                  y={y * scale}
                  width={scale}
                  height={scale}
                  fill={CELL_COLORS[cell.type]}
                  opacity={0.8}
                />
              );
            })
          )}

          {startPos && (
            <rect
              x={startPos.x * scale}
              y={startPos.y * scale}
              width={scale}
              height={scale}
              fill="#00ff00"
              rx={1}
            />
          )}

          {endPos && (
            <rect
              x={endPos.x * scale}
              y={endPos.y * scale}
              width={scale}
              height={scale}
              fill="#ff00ff"
              rx={1}
            />
          )}

          {agents.map((agent) => (
            <circle
              key={agent.id}
              cx={agent.position.x * scale + scale / 2}
              cy={agent.position.y * scale + scale / 2}
              r={scale / 2}
              fill={agent.color}
            />
          ))}
        </svg>
      </div>
    </motion.div>
  );
};

export default Minimap;

