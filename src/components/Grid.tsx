import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Cell } from './Cell';
import { useStore } from '../store/useStore';
import { Position, CellType } from '../types';
import { positionKey } from '../utils/grid';
import { motion } from 'framer-motion';

const Grid: React.FC = () => {
  const {
    grid,
    gridConfig,
    startPos,
    endPos,
    agents,
    simulation,
    environment,
    updateCell,
    setStartPos,
    setEndPos,
    getCellAt,
  } = useStore();

  const [hoveredCell, setHoveredCell] = useState<Position | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragType, setDragType] = useState<CellType | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const cellSize = gridConfig.cellSize;

  const handleCellClick = useCallback(
    (pos: Position) => {
      const cell = getCellAt(pos);
      if (!cell) return;

      if (simulation.selectedAlgorithm === 'hybrid') return;

      // Toggle between start and end
      if (!startPos) {
        updateCell(pos, { type: 'start' });
        setStartPos(pos);
      } else if (!endPos) {
        updateCell(pos, { type: 'end' });
        setEndPos(pos);
      } else {
        // Place obstacles or other types
        const types: CellType[] = ['obstacle', 'road', 'building', 'water', 'park', 'traffic-light', 'accident', 'construction'];
        const currentIndex = types.indexOf(cell.type);
        const nextType = types[(currentIndex + 1) % types.length];
        updateCell(pos, { type: nextType, weight: nextType === 'road' ? 1 : Infinity });
      }
    },
    [startPos, endPos, simulation.selectedAlgorithm, updateCell, setStartPos, setEndPos, getCellAt]
  );

  const handleMouseDown = useCallback(
    (pos: Position) => {
      setIsDragging(true);
      const cell = getCellAt(pos);
      if (cell) {
        setDragType(cell.type === 'road' ? 'obstacle' : 'road');
        updateCell(pos, { type: dragType || 'obstacle' });
      }
    },
    [getCellAt, updateCell, dragType]
  );

  const handleMouseEnter = useCallback(
    (pos: Position) => {
      setHoveredCell(pos);
      if (isDragging && dragType) {
        updateCell(pos, { type: dragType });
      }
    },
    [isDragging, dragType, updateCell]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragType(null);
  }, []);

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseUp]);

  return (
    <motion.div
      ref={gridRef}
      className="relative overflow-auto bg-dark-800 rounded-xl border border-white/10"
      style={{
        maxWidth: '100%',
        maxHeight: 'calc(100vh - 200px)',
      }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div
        className="relative"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${grid[0]?.length || 0}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${grid.length}, ${cellSize}px)`,
          gap: 0,
          padding: 8,
        }}
      >
        {grid.map((row, y) =>
          row.map((cell, x) => (
            <div
              key={positionKey({ x, y })}
              onMouseDown={() => handleMouseDown({ x, y })}
            >
              <Cell
                cell={cell}
                cellSize={cellSize}
                isHovered={hoveredCell?.x === x && hoveredCell?.y === y}
                onClick={() => handleCellClick({ x, y })}
                onMouseEnter={() => handleMouseEnter({ x, y })}
                onMouseLeave={() => setHoveredCell(null)}
              />
            </div>
          ))
        )}

        {/* Agent overlays */}
        {agents.map((agent) => (
          <motion.div
            key={agent.id}
            className="absolute pointer-events-none z-10 flex items-center justify-center"
            style={{
              width: cellSize,
              height: cellSize,
              left: agent.position.x * cellSize + 8,
              top: agent.position.y * cellSize + 8,
            }}
            animate={{
              left: agent.position.x * cellSize + 8,
              top: agent.position.y * cellSize + 8,
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 20,
              duration: 0.5 / agent.speed,
            }}
          >
            <div
              className="w-full h-full rounded-full flex items-center justify-center text-lg"
              style={{
                backgroundColor: `${agent.color}40`,
                border: `2px solid ${agent.color}`,
                boxShadow: `0 0 12px ${agent.color}80`,
              }}
            >
              {agent.icon}
            </div>
          </motion.div>
        ))}

        {/* Disaster overlays */}
        {environment.activeDisasters.map((disaster) => (
          <motion.div
            key={disaster.id}
            className="absolute pointer-events-none z-5 rounded-full"
            style={{
              width: disaster.radius * 2 * cellSize,
              height: disaster.radius * 2 * cellSize,
              left: disaster.center.x * cellSize + 8 - (disaster.radius - 0.5) * cellSize,
              top: disaster.center.y * cellSize + 8 - (disaster.radius - 0.5) * cellSize,
              backgroundColor: `rgba(255, 50, 50, ${0.1 + disaster.severity * 0.2})`,
              border: `2px dashed rgba(255, 100, 100, ${0.3 + disaster.severity * 0.3})`,
            }}
            animate={{
              scale: [1, 1.05, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default Grid;

