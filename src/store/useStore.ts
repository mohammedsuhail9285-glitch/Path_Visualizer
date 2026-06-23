import { create } from 'zustand';
import {
  Cell,
  Position,
  Agent,
  AgentType,
  AlgorithmName,
  AlgorithmResult,
  AlgorithmStats,
  EnvironmentState,
  SimulationState,
  GridConfig,
  HybridDecision,
  DisasterEvent,
  TrafficPrediction,
} from '../types';
import {
  createGrid,
  cloneGrid,
  clearVisualization,
  generateRandomCity,
  applyCongestion,
  applyWeatherToGrid,
  findRandomRoad,
} from '../utils/grid';
import {
  createDefaultEnvironment,
  createDisasterEvent,
  AGENT_CONFIGS,
} from '../utils/terrain';
import { DEFAULT_GRID_CONFIG } from '../utils/grid';

interface AppState {
  // Grid
  grid: Cell[][];
  gridConfig: GridConfig;
  startPos: Position | null;
  endPos: Position | null;
  
  // Agents
  agents: Agent[];
  selectedAgentId: string | null;
  
  // Simulation
  simulation: SimulationState;
  
  // Environment
  environment: EnvironmentState;
  
  // Results
  results: AlgorithmResult[];
  algorithmStats: AlgorithmStats[];
  predictions: TrafficPrediction[];
  hybridDecision: HybridDecision | null;
  
  // History
  stepHistory: Cell[][][];
  currentHistoryIndex: number;
  
  // Actions
  setGrid: (grid: Cell[][]) => void;
  updateCell: (pos: Position, updates: Partial<Cell>) => void;
  setStartPos: (pos: Position | null) => void;
  setEndPos: (pos: Position | null) => void;
  
  addAgent: (type: AgentType, start: Position, target: Position) => void;
  removeAgent: (id: string) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  selectAgent: (id: string | null) => void;
  moveAgentStep: (id: string) => void;
  
  setSimulation: (updates: Partial<SimulationState>) => void;
  setEnvironment: (updates: Partial<EnvironmentState>) => void;
  
  addResult: (result: AlgorithmResult) => void;
  clearResults: () => void;
  setAlgorithmStats: (stats: AlgorithmStats[]) => void;
  setPredictions: (predictions: TrafficPrediction[]) => void;
  setHybridDecision: (decision: HybridDecision | null) => void;
  
  addDisaster: (disaster: DisasterEvent) => void;
  removeDisaster: (id: string) => void;
  
  generateCity: (density?: number) => void;
  applyWeather: () => void;
  applyTraffic: () => void;
  clearGridVisualization: () => void;
  resetGrid: () => void;
  
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  
  // Computed
  getAgentById: (id: string) => Agent | undefined;
  getCellAt: (pos: Position) => Cell | null;
}

let agentIdCounter = 0;

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  grid: createGrid(DEFAULT_GRID_CONFIG.rows, DEFAULT_GRID_CONFIG.cols),
  gridConfig: DEFAULT_GRID_CONFIG,
  startPos: null,
  endPos: null,
  
  agents: [],
  selectedAgentId: null,
  
  simulation: {
    isRunning: false,
    speed: 1,
    step: 0,
    selectedAlgorithm: 'astar',
    showHeatmap: false,
    showPredictions: false,
    showExplored: true,
    mode: '2d',
    error: null,
  },
  
  environment: createDefaultEnvironment(),
  
  results: [],
  algorithmStats: [],
  predictions: [],
  hybridDecision: null,
  
  stepHistory: [],
  currentHistoryIndex: -1,

  // Grid actions
  setGrid: (grid) => set({ grid }),
  
  updateCell: (pos, updates) => {
    const { grid } = get();
    const newGrid = cloneGrid(grid);
    if (newGrid[pos.y] && newGrid[pos.y][pos.x]) {
      newGrid[pos.y][pos.x] = { ...newGrid[pos.y][pos.x], ...updates };
    }
    set({ grid: newGrid });
  },
  
  setStartPos: (pos) => set({ startPos: pos }),
  setEndPos: (pos) => set({ endPos: pos }),

  // Agent actions
  addAgent: (type, start, target) => {
    const config = AGENT_CONFIGS[type];
    const newAgent: Agent = {
      id: `agent-${++agentIdCounter}`,
      type,
      position: start,
      target,
      path: [],
      exploredNodes: [],
      speed: config.baseSpeed,
      color: config.color,
      icon: config.icon,
      isMoving: false,
      algorithm: 'astar',
      rerouteCount: 0,
      energy: 100,
      personality: config.personality,
    };
    set((state) => ({ agents: [...state.agents, newAgent] }));
  },
  
  removeAgent: (id) => {
    set((state) => ({
      agents: state.agents.filter((a) => a.id !== id),
      selectedAgentId: state.selectedAgentId === id ? null : state.selectedAgentId,
    }));
  },
  
  updateAgent: (id, updates) => {
    set((state) => ({
      agents: state.agents.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      ),
    }));
  },
  
  selectAgent: (id) => set({ selectedAgentId: id }),
  
  moveAgentStep: (id) => {
    const { agents } = get();
    const agent = agents.find((a) => a.id === id);
    if (!agent || agent.path.length === 0 || !agent.isMoving) return;
    
    const nextPos = agent.path[0];
    const remainingPath = agent.path.slice(1);
    
    set((state) => ({
      agents: state.agents.map((a) =>
        a.id === id
          ? {
              ...a,
              position: nextPos,
              path: remainingPath,
              isMoving: remainingPath.length > 0,
              energy: Math.max(0, a.energy - 0.5),
            }
          : a
      ),
    }));
  },

  // Simulation actions
  setSimulation: (updates) =>
    set((state) => ({
      simulation: { ...state.simulation, ...updates },
    })),

  // Environment actions
  setEnvironment: (updates) =>
    set((state) => ({
      environment: { ...state.environment, ...updates },
    })),
  
  addDisaster: (disaster) =>
    set((state) => ({
      environment: {
        ...state.environment,
        activeDisasters: [...state.environment.activeDisasters, disaster],
      },
    })),
  
  removeDisaster: (id) =>
    set((state) => ({
      environment: {
        ...state.environment,
        activeDisasters: state.environment.activeDisasters.filter(
          (d) => d.id !== id
        ),
      },
    })),

  // Results
  addResult: (result) =>
    set((state) => ({ results: [...state.results, result] })),
  clearResults: () => set({ results: [], algorithmStats: [] }),
  setAlgorithmStats: (stats) => set({ algorithmStats: stats }),
  setPredictions: (predictions) => set({ predictions }),
  setHybridDecision: (decision) => set({ hybridDecision: decision }),

  // Grid generation
  generateCity: (density = 0.3) => {
    const { gridConfig } = get();
    const grid = createGrid(gridConfig.rows, gridConfig.cols);
    const cityGrid = generateRandomCity(grid, density);
    
    const start = findRandomRoad(cityGrid);
    const end = findRandomRoad(cityGrid);
    
    if (start && end) {
      cityGrid[start.y][start.x].type = 'start';
      cityGrid[end.y][end.x].type = 'end';
    }
    
    set({
      grid: cityGrid,
      startPos: start,
      endPos: end,
      agents: [],
      results: [],
    });
  },
  
  applyWeather: () => {
    const { grid, environment } = get();
    const newGrid = applyWeatherToGrid(grid, environment.weather);
    set({ grid: newGrid });
  },
  
  applyTraffic: () => {
    const { grid, environment } = get();
    const newGrid = applyCongestion(grid, environment.trafficDensity);
    set({ grid: newGrid });
  },
  
  clearGridVisualization: () => {
    const { grid } = get();
    set({ grid: clearVisualization(grid) });
  },
  
  resetGrid: () => {
    const { gridConfig } = get();
    set({
      grid: createGrid(gridConfig.rows, gridConfig.cols),
      startPos: null,
      endPos: null,
      agents: [],
      results: [],
      stepHistory: [],
      currentHistoryIndex: -1,
    });
  },

  // History
  pushHistory: () => {
    const { grid, stepHistory, currentHistoryIndex } = get();
    const newHistory = stepHistory.slice(0, currentHistoryIndex + 1);
    newHistory.push(cloneGrid(grid));
    set({
      stepHistory: newHistory,
      currentHistoryIndex: newHistory.length - 1,
    });
  },
  
  undo: () => {
    const { stepHistory, currentHistoryIndex } = get();
    if (currentHistoryIndex > 0) {
      set({
        grid: cloneGrid(stepHistory[currentHistoryIndex - 1]),
        currentHistoryIndex: currentHistoryIndex - 1,
      });
    }
  },
  
  redo: () => {
    const { stepHistory, currentHistoryIndex } = get();
    if (currentHistoryIndex < stepHistory.length - 1) {
      set({
        grid: cloneGrid(stepHistory[currentHistoryIndex + 1]),
        currentHistoryIndex: currentHistoryIndex + 1,
      });
    }
  },

  // Computed helpers
  getAgentById: (id) => get().agents.find((a) => a.id === id),
  getCellAt: (pos) => {
    const { grid } = get();
    if (grid[pos.y] && grid[pos.y][pos.x]) {
      return grid[pos.y][pos.x];
    }
    return null;
  },
}));

