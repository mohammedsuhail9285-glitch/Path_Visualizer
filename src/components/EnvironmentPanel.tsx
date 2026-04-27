import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Flame, Droplets, Hammer, Users, TrafficCone } from 'lucide-react';
import { useStore } from '../store/useStore';
import { DISASTER_TYPES } from '../utils/terrain';
import { createDisasterEvent } from '../utils/terrain';
import { Position } from '../types';

const EnvironmentPanel: React.FC = () => {
  const { grid, environment, addDisaster, applyTraffic, setEnvironment } = useStore();
  const [selectedDisaster, setSelectedDisaster] = useState<string | null>(null);

  const handleGridClickForDisaster = (pos: Position) => {
    if (!selectedDisaster) return;
    const disasterType = DISASTER_TYPES.find((d) => d.type === selectedDisaster);
    if (!disasterType) return;

    const event = createDisasterEvent(
      disasterType.type,
      pos,
      disasterType.radius,
      0.5 + Math.random() * 0.5
    );
    addDisaster(event);

    // Update grid cells in disaster radius
    const { setGrid, grid: currentGrid } = useStore.getState();
    const newGrid = currentGrid.map((row) =>
      row.map((cell) => {
        const dx = cell.x - pos.x;
        const dy = cell.y - pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= disasterType.radius) {
          return {
            ...cell,
            type: disasterType.type === 'fire' || disasterType.type === 'flood'
              ? 'disaster'
              : disasterType.type === 'accident'
              ? 'accident'
              : disasterType.type === 'construction'
              ? 'construction'
              : 'crowd',
            weight: getDefaultWeight(disasterType.type),
          };
        }
        return cell;
      })
    );
    setGrid(newGrid);
    setSelectedDisaster(null);
  };

  const getDefaultWeight = (type: string): number => {
    const weights: Record<string, number> = {
      fire: 20,
      flood: 15,
      accident: 10,
      construction: 5,
      crowd: 8,
    };
    return weights[type] ?? 1;
  };

  return (
    <motion.div
      className="glass-panel p-4 flex flex-col gap-4"
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
        <AlertTriangle size={14} className="text-neon-orange" />
        Disaster Simulation
      </h3>

      <div className="grid grid-cols-5 gap-2">
        {DISASTER_TYPES.map((disaster) => (
          <button
            key={disaster.type}
            onClick={() =>
              setSelectedDisaster(
                selectedDisaster === disaster.type ? null : disaster.type
              )
            }
            className={`btn-secondary p-2 flex flex-col items-center gap-1 text-xs ${
              selectedDisaster === disaster.type
                ? 'border-neon-orange text-neon-orange'
                : ''
            }`}
          >
            <span className="text-lg">
              {disaster.type === 'fire' && <Flame size={16} />}
              {disaster.type === 'flood' && <Droplets size={16} />}
              {disaster.type === 'accident' && <AlertTriangle size={16} />}
              {disaster.type === 'construction' && <Hammer size={16} />}
              {disaster.type === 'crowd' && <Users size={16} />}
            </span>
            <span className="text-[10px]">{disaster.label}</span>
          </button>
        ))}
      </div>

      {selectedDisaster && (
        <motion.div
          className="text-xs text-neon-orange bg-neon-orange/10 rounded-lg px-3 py-2"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          Click on the grid to place the {selectedDisaster}
        </motion.div>
      )}

      {/* Traffic Density */}
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
          <TrafficCone size={14} className="text-neon-yellow" />
          Traffic Density
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={environment.trafficDensity}
            onChange={(e) =>
              setEnvironment({ trafficDensity: parseFloat(e.target.value) })
            }
            className="flex-1 accent-neon-yellow"
          />
          <span className="text-xs text-white/50 w-12">
            {(environment.trafficDensity * 100).toFixed(0)}%
          </span>
        </div>
        <button onClick={applyTraffic} className="btn-secondary text-xs">
          Apply Traffic
        </button>
      </div>

      {/* Active Disasters */}
      {environment.activeDisasters.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-white/70">Active Events</h3>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {environment.activeDisasters.map((disaster) => (
              <div
                key={disaster.id}
                className="flex items-center justify-between bg-dark-700/50 rounded px-2 py-1"
              >
                <span className="text-xs flex items-center gap-1">
                  {disaster.type === 'fire' && '🔥'}
                  {disaster.type === 'flood' && '🌊'}
                  {disaster.type === 'accident' && '💥'}
                  {disaster.type === 'construction' && '🚧'}
                  {disaster.type === 'crowd' && '👥'}
                  <span className="capitalize">{disaster.type}</span>
                </span>
                <span className="text-xs text-white/40">
                  r={disaster.radius}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default EnvironmentPanel;

