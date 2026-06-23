import React from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Zap,
  Wind,
  CloudRain,
  Snowflake,
  CloudFog,
  Sun,
  Moon,
  Plus,
  Trash2,
  Settings,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { AlgorithmName, AgentType, WeatherType } from '../types';

const ALGORITHMS: { value: AlgorithmName; label: string }[] = [
  { value: 'bfs', label: 'BFS' },
  { value: 'dfs', label: 'DFS' },
  { value: 'dijkstra', label: 'Dijkstra' },
  { value: 'astar', label: 'A*' },
  { value: 'bidirectional-bfs', label: 'Bidirectional BFS' },
  { value: 'greedy', label: 'Greedy Best First' },
  { value: 'bellman-ford', label: 'Bellman-Ford' },
  { value: 'jps', label: 'Jump Point Search' },
  { value: 'dstar', label: 'D* Lite' },
  { value: 'theta-star', label: 'Theta*' },
  { value: 'aco', label: 'Ant Colony' },
  { value: 'genetic', label: 'Genetic Algorithm' },
  { value: 'hybrid', label: 'AI Hybrid' },
];

const AGENTS: { type: AgentType; label: string; icon: string }[] = [
  { type: 'ambulance', label: 'Ambulance', icon: '🚑' },
  { type: 'tourist', label: 'Tourist', icon: '📸' },
  { type: 'delivery', label: 'Delivery', icon: '📦' },
  { type: 'police', label: 'Police', icon: '🚔' },
  { type: 'drone', label: 'Drone', icon: '🚁' },
];

const WEATHER: { type: WeatherType; label: string; icon: React.ReactNode }[] = [
  { type: 'clear', label: 'Clear', icon: <Sun size={16} /> },
  { type: 'rain', label: 'Rain', icon: <CloudRain size={16} /> },
  { type: 'fog', label: 'Fog', icon: <CloudFog size={16} /> },
  { type: 'snow', label: 'Snow', icon: <Snowflake size={16} /> },
  { type: 'storm', label: 'Storm', icon: <Wind size={16} /> },
];

const Controls: React.FC = () => {
  const {
    simulation,
    environment,
    startPos,
    endPos,
    agents,
    grid,
    setSimulation,
    setEnvironment,
    addAgent,
    removeAgent,
    clearGridVisualization,
    generateCity,
    resetGrid,
    applyWeather,
    results,
    runAlgorithm,
    addResult,
  } = useStore();

  const handleRun = () => {
    if (!startPos || !endPos) return;

    setSimulation({ isRunning: true, error: null });
    clearGridVisualization();

    try {
      const result = runAlgorithm(simulation.selectedAlgorithm, grid, startPos, endPos);
      addResult(result);

      // Update grid visualization
      const newGrid = grid.map((row) =>
        row.map((cell) => {
          const isExplored = result.exploredNodes.some(
            (n) => n.x === cell.x && n.y === cell.y
          );
          const isPath = result.path.some(
            (n) => n.x === cell.x && n.y === cell.y
          );
          return { ...cell, isExplored, isPath };
        })
      );
      useStore.getState().setGrid(newGrid);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown error';
      console.error(`Algorithm "${simulation.selectedAlgorithm}" failed: ${message}`);
      useStore.getState().setSimulation({ error: `Algorithm failed: ${message}` });
    }

    setSimulation({ isRunning: false });
  };

  const handleAddAgent = (type: AgentType) => {
    if (!startPos || !endPos) return;
    // Find a road near start
    let agentStart = startPos;
    let agentTarget = endPos;

    // Simple offset for multiple agents
    if (agents.length > 0) {
      agentStart = {
        x: Math.min(grid[0].length - 1, startPos.x + agents.length),
        y: startPos.y,
      };
    }

    addAgent(type, agentStart, agentTarget);
  };

  const handleWeatherChange = (weather: WeatherType) => {
    setEnvironment({ weather });
    setTimeout(() => applyWeather(), 0);
  };

  return (
    <motion.div
      className="glass-panel p-4 flex flex-col gap-4"
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Simulation Controls */}
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
          <Zap size={14} className="text-neon-yellow" />
          Simulation
        </h3>
        <div className="flex gap-2">
          <button
            onClick={handleRun}
            disabled={!startPos || !endPos || simulation.isRunning}
            className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {simulation.isRunning ? <Pause size={16} /> : <Play size={16} />}
            {simulation.isRunning ? 'Running...' : 'Run'}
          </button>
          <button
            onClick={clearGridVisualization}
            className="btn-secondary"
            title="Clear visualization"
          >
            <RotateCcw size={16} />
          </button>
        </div>

        {simulation.error && (
          <div className="text-xs text-red-400 bg-red-400/10 border border-red-400/30 rounded px-2 py-1">
            {simulation.error}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-xs text-white/50">Speed</span>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={simulation.speed}
            onChange={(e) => setSimulation({ speed: parseFloat(e.target.value) })}
            className="flex-1 accent-neon-blue"
          />
          <span className="text-xs text-white/50 w-8">{simulation.speed.toFixed(1)}x</span>
        </div>
      </div>

      {/* Algorithm Selector */}
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
          Algorithm
        </h3>
        <select
          value={simulation.selectedAlgorithm}
          onChange={(e) => setSimulation({ selectedAlgorithm: e.target.value as AlgorithmName })}
          className="bg-dark-700 border border-white/20 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-blue"
        >
          {ALGORITHMS.map((algo) => (
            <option key={algo.value} value={algo.value}>
              {algo.label}
            </option>
          ))}
        </select>
      </div>

      {/* Agent Controls */}
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
          <Plus size={14} className="text-neon-green" />
          Agents
        </h3>
        <div className="grid grid-cols-5 gap-1">
          {AGENTS.map((agent) => (
            <button
              key={agent.type}
              onClick={() => handleAddAgent(agent.type)}
              disabled={!startPos || !endPos}
              className="btn-secondary p-2 flex flex-col items-center gap-1 text-xs disabled:opacity-50"
              title={agent.label}
            >
              <span className="text-lg">{agent.icon}</span>
              <span className="text-[10px]">{agent.label}</span>
            </button>
          ))}
        </div>
        {agents.length > 0 && (
          <div className="flex flex-col gap-1 max-h-32 overflow-y-auto">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-center justify-between bg-dark-700/50 rounded px-2 py-1"
              >
                <span className="text-xs flex items-center gap-1">
                  {agent.icon} {agent.type}
                </span>
                <button
                  onClick={() => removeAgent(agent.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weather Controls */}
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
          {environment.timeOfDay === 'day' ? <Sun size={14} /> : <Moon size={14} />}
          Environment
        </h3>
        <div className="flex gap-1">
          {WEATHER.map((w) => (
            <button
              key={w.type}
              onClick={() => handleWeatherChange(w.type)}
              className={`btn-secondary p-2 flex-1 flex flex-col items-center gap-1 text-xs ${
                environment.weather === w.type ? 'border-neon-blue text-neon-blue' : ''
              }`}
            >
              {w.icon}
              <span className="text-[10px]">{w.label}</span>
            </button>
          ))}
        </div>
        <button
          onClick={() => setEnvironment({ timeOfDay: environment.timeOfDay === 'day' ? 'night' : 'day' })}
          className="btn-secondary text-xs"
        >
          Toggle {environment.timeOfDay === 'day' ? 'Night' : 'Day'} Mode
        </button>
      </div>

      {/* Map Generation */}
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
          <Settings size={14} />
          City Generator
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => generateCity(0.2)}
            className="btn-secondary flex-1 text-xs"
          >
            Small City
          </button>
          <button
            onClick={() => generateCity(0.4)}
            className="btn-secondary flex-1 text-xs"
          >
            Large City
          </button>
        </div>
        <button onClick={resetGrid} className="btn-secondary text-xs text-red-400">
          Reset Grid
        </button>
      </div>
    </motion.div>
  );
};

export default Controls;

