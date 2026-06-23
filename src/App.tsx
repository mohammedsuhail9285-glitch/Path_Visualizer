import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import Grid from './components/Grid';
import Controls from './components/Controls';
import Dashboard from './components/Dashboard';
import EnvironmentPanel from './components/EnvironmentPanel';
import Minimap from './components/Minimap';
import { useStore } from './store/useStore';
import { selectHybridAlgorithm, runAlgorithm } from './algorithms/hybridSelector';
import { generateTrafficPredictions } from './utils/predictions';

const App: React.FC = () => {
  const {
    simulation,
    environment,
    grid,
    startPos,
    endPos,
    agents,
    setSimulation,
    setPredictions,
    setHybridDecision,
    moveAgentStep,
    addResult,
    clearGridVisualization,
  } = useStore();

  // Auto-select hybrid algorithm when conditions change
  useEffect(() => {
    if (simulation.selectedAlgorithm === 'hybrid' && startPos && endPos) {
      const decision = selectHybridAlgorithm(
        grid,
        startPos,
        endPos,
        environment.trafficDensity,
        environment.activeDisasters.length > 0,
        environment.activeDisasters.some((d) => d.type === 'fire' || d.type === 'accident')
      );
      setHybridDecision(decision);
    }
  }, [
    simulation.selectedAlgorithm,
    grid,
    startPos,
    endPos,
    environment.trafficDensity,
    environment.activeDisasters,
    setHybridDecision,
  ]);

  // Generate traffic predictions periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (simulation.showPredictions) {
        const predictions = generateTrafficPredictions(grid);
        setPredictions(predictions);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [simulation.showPredictions, grid, setPredictions]);

  // Agent movement simulation
  useEffect(() => {
    if (!simulation.isRunning || agents.length === 0) return;

    const interval = setInterval(() => {
      agents.forEach((agent) => {
        if (agent.path.length > 0 && agent.isMoving) {
          moveAgentStep(agent.id);
        }
      });
    }, 1000 / simulation.speed);

    return () => clearInterval(interval);
  }, [simulation.isRunning, simulation.speed, agents, moveAgentStep]);

  const handleRunWithVisualization = useCallback(() => {
    if (!startPos || !endPos) return;

    setSimulation({ isRunning: true, error: null });
    clearGridVisualization();

    const algoToRun =
      simulation.selectedAlgorithm === 'hybrid'
        ? useStore.getState().hybridDecision?.selectedAlgorithm || 'astar'
        : simulation.selectedAlgorithm;

    try {
      const result = runAlgorithm(algoToRun, grid, startPos, endPos);
      addResult(result);

      // Animate visualization
      let step = 0;
      const totalSteps = result.exploredNodes.length;
      const animateInterval = setInterval(() => {
        if (step >= totalSteps) {
          clearInterval(animateInterval);
          
          // Show final path
          const newGrid = grid.map((row) =>
            row.map((cell) => {
              const isPath = result.path.some(
                (n) => n.x === cell.x && n.y === cell.y
              );
              return { ...cell, isPath };
            })
          );
          useStore.getState().setGrid(newGrid);
          setSimulation({ isRunning: false });
          return;
        }

        const currentNode = result.exploredNodes[step];
        useStore.getState().updateCell(currentNode, { isExplored: true });
        step++;
      }, 20 / simulation.speed);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown error';
      console.error(`Algorithm "${algoToRun}" failed: ${message}`);
      setSimulation({ isRunning: false, error: `Algorithm failed: ${message}` });
    }
  }, [
    startPos,
    endPos,
    simulation.selectedAlgorithm,
    simulation.speed,
    grid,
    addResult,
    setSimulation,
    clearGridVisualization,
  ]);

  // Update the Controls run handler
  useEffect(() => {
    const originalRun = useStore.getState;
    // This is handled in Controls component directly
  }, []);

  return (
    <div className="min-h-screen bg-dark-900 bg-grid-pattern flex flex-col gap-4 p-4">
      <Header />

      <div className="flex-1 flex gap-4 min-h-0">
        {/* Left Sidebar */}
        <div className="w-72 flex flex-col gap-4 shrink-0 overflow-y-auto">
          <Controls />
          <EnvironmentPanel />
          <Minimap />
        </div>

        {/* Main Grid Area */}
        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <Grid />
          </div>

          {/* Bottom Info Bar */}
          <AnimatePresence>
            {useStore.getState().hybridDecision && (
              <motion.div
                className="glass-panel p-3 flex items-center gap-4"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
              >
                <span className="text-xs text-white/50">AI Decision:</span>
                <span className="text-sm text-neon-blue font-mono">
                  {useStore.getState().hybridDecision?.selectedAlgorithm.toUpperCase()}
                </span>
                <span className="text-xs text-white/50">
                  {useStore.getState().hybridDecision?.reasoning}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar - Dashboard */}
        <div className="w-80 shrink-0">
          <Dashboard />
        </div>
      </div>
    </div>
  );
};

export default App;

