import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import { Activity, Clock, GitBranch, Box, Brain, TrendingUp } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAlgorithmColor } from '../utils/colors';

const Dashboard: React.FC = () => {
  const { results, algorithmStats, hybridDecision, predictions, simulation } = useStore();

  const latestResult = results[results.length - 1];

  const comparisonData = results.map((r) => ({
    name: r.algorithm.toUpperCase(),
    time: r.timeMs,
    nodes: r.nodesExplored,
    pathLength: r.pathLength,
    memory: r.memoryUsed,
    fill: getAlgorithmColor(r.algorithm),
  }));

  const radarData = latestResult
    ? [
        { metric: 'Speed', value: Math.max(0, 100 - latestResult.timeMs), fullMark: 100 },
        { metric: 'Efficiency', value: Math.max(0, 100 - latestResult.nodesExplored / 10), fullMark: 100 },
        { metric: 'Path Quality', value: latestResult.pathLength > 0 ? 100 / latestResult.pathLength : 0, fullMark: 100 },
        { metric: 'Memory', value: Math.max(0, 100 - latestResult.memoryUsed / 100), fullMark: 100 },
      ]
    : [];

  return (
    <motion.div
      className="glass-panel p-4 flex flex-col gap-4 max-h-[calc(100vh-100px)] overflow-y-auto"
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <h2 className="text-lg font-bold text-gradient flex items-center gap-2">
        <Activity size={20} />
        AI Analytics Dashboard
      </h2>

      {/* Latest Result Stats */}
      {latestResult && (
        <div className="grid grid-cols-2 gap-2">
          <div className="stat-card">
            <span className="stat-label flex items-center gap-1">
              <Clock size={12} /> Time
            </span>
            <span className="stat-value text-neon-blue">
              {latestResult.timeMs.toFixed(2)}ms
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label flex items-center gap-1">
              <GitBranch size={12} /> Nodes
            </span>
            <span className="stat-value text-neon-purple">
              {latestResult.nodesExplored}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label flex items-center gap-1">
              <Box size={12} /> Path
            </span>
            <span className="stat-value text-neon-green">
              {latestResult.pathLength}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label flex items-center gap-1">
              <TrendingUp size={12} /> Memory
            </span>
            <span className="stat-value text-neon-orange">
              {latestResult.memoryUsed}
            </span>
          </div>
        </div>
      )}

      {/* Hybrid AI Decision */}
      {hybridDecision && (
        <motion.div
          className="glass-panel-strong p-3 border-l-4 border-l-neon-blue"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
        >
          <h3 className="text-sm font-semibold text-neon-blue flex items-center gap-2">
            <Brain size={16} />
            AI Engine Decision
          </h3>
          <p className="text-xs text-white/70 mt-1">
            Selected: <span className="text-white font-mono">{hybridDecision.selectedAlgorithm.toUpperCase()}</span>
          </p>
          <p className="text-xs text-white/50 mt-1">{hybridDecision.reasoning}</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-2 bg-dark-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-neon-blue"
                initial={{ width: 0 }}
                animate={{ width: `${hybridDecision.confidence * 100}%` }}
                transition={{ duration: 1 }}
              />
            </div>
            <span className="text-xs text-neon-blue font-mono">
              {(hybridDecision.confidence * 100).toFixed(0)}%
            </span>
          </div>
        </motion.div>
      )}

      {/* Algorithm Comparison Chart */}
      {comparisonData.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-white/70">Performance Comparison</h3>
          <div className="h-40 bg-dark-800/50 rounded-lg p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(10,10,15,0.9)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="time" fill="#00f3ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Radar Chart */}
      {radarData.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-white/70">Algorithm Profile</h3>
          <div className="h-48 bg-dark-800/50 rounded-lg p-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10 }} />
                <PolarRadiusAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 8 }} />
                <Radar
                  name={latestResult.algorithm.toUpperCase()}
                  dataKey="value"
                  stroke="#00f3ff"
                  fill="#00f3ff"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Predictions */}
      {predictions.length > 0 && simulation.showPredictions && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-white/70">Traffic Predictions</h3>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {predictions.slice(0, 10).map((pred, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-dark-700/50 rounded px-2 py-1 text-xs"
              >
                <span className="text-white/60">
                  ({pred.cell.x}, {pred.cell.y})
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-neon-orange"
                      style={{ width: `${pred.predictedCongestion * 100}%` }}
                    />
                  </div>
                  <span className="text-neon-orange w-8 text-right">
                    {(pred.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Dashboard;

