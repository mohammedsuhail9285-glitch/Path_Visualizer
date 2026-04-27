import React from 'react';
import { motion } from 'framer-motion';
import { Map, Activity, Cpu } from 'lucide-react';
import { useStore } from '../store/useStore';

const Header: React.FC = () => {
  const { simulation, environment, agents, results } = useStore();

  return (
    <motion.header
      className="glass-panel-strong px-6 py-3 flex items-center justify-between"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-neon-blue/20 border border-neon-blue/50 flex items-center justify-center">
          <Map size={20} className="text-neon-blue" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white leading-tight">
            Smart Pathfinding Visualizer
          </h1>
          <p className="text-xs text-white/50">
            Adaptive Navigation Intelligence System
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Cpu size={14} className="text-neon-purple" />
          <span className="text-xs text-white/60">
            Algorithm:{' '}
            <span className="text-neon-purple font-mono">
              {simulation.selectedAlgorithm.toUpperCase()}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Activity size={14} className="text-neon-green" />
          <span className="text-xs text-white/60">
            Agents:{' '}
            <span className="text-neon-green font-mono">{agents.length}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              simulation.isRunning ? 'bg-neon-green animate-pulse' : 'bg-white/30'
            }`}
          />
          <span className="text-xs text-white/60">
            {simulation.isRunning ? 'Running' : 'Idle'}
          </span>
        </div>

        {environment.activeDisasters.length > 0 && (
          <motion.div
            className="flex items-center gap-2 text-neon-orange"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <span className="text-xs">
              ⚠️ {environment.activeDisasters.length} Active Events
            </span>
          </motion.div>
        )}

        {results.length > 0 && (
          <div className="text-xs text-white/40">
            Last: {results[results.length - 1].timeMs.toFixed(1)}ms
          </div>
        )}
      </div>
    </motion.header>
  );
};

export default Header;

