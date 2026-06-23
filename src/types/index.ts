export interface Position {
  x: number;
  y: number;
}

export interface Cell {
  x: number;
  y: number;
  type: CellType;
  weight: number;
  isVisited: boolean;
  isPath: boolean;
  isExplored: boolean;
  congestion: number;
  weather: WeatherType;
  elevation: number;
}

export type CellType =
  | 'road'
  | 'building'
  | 'obstacle'
  | 'traffic-light'
  | 'flyover'
  | 'tunnel'
  | 'water'
  | 'park'
  | 'accident'
  | 'construction'
  | 'start'
  | 'end'
  | 'disaster'
  | 'crowd';

export type WeatherType = 'clear' | 'rain' | 'fog' | 'snow' | 'storm';

export type AgentType = 'ambulance' | 'tourist' | 'delivery' | 'police' | 'drone';

export interface Agent {
  id: string;
  type: AgentType;
  position: Position;
  target: Position;
  path: Position[];
  exploredNodes: Position[];
  speed: number;
  color: string;
  icon: string;
  isMoving: boolean;
  algorithm: AlgorithmName;
  rerouteCount: number;
  energy: number;
  personality: AgentPersonality;
}

export interface AgentPersonality {
  name: string;
  priority: 'speed' | 'scenic' | 'energy' | 'safety' | 'aerial';
  avoidTypes: CellType[];
  preferTypes: CellType[];
  speedMultiplier: number;
  riskTolerance: number;
}

export type AlgorithmName =
  | 'bfs'
  | 'dfs'
  | 'dijkstra'
  | 'astar'
  | 'bidirectional-bfs'
  | 'greedy'
  | 'bellman-ford'
  | 'jps'
  | 'dstar'
  | 'theta-star'
  | 'aco'
  | 'genetic'
  | 'hybrid';

export interface AlgorithmResult {
  path: Position[];
  exploredNodes: Position[];
  timeMs: number;
  nodesExplored: number;
  pathLength: number;
  memoryUsed: number;
  algorithm: AlgorithmName;
}

export interface AlgorithmStats {
  algorithm: AlgorithmName;
  avgTime: number;
  avgNodes: number;
  avgPathLength: number;
  successRate: number;
  runs: number;
}

export interface EnvironmentState {
  weather: WeatherType;
  timeOfDay: 'day' | 'night';
  activeDisasters: DisasterEvent[];
  trafficDensity: number;
  globalCongestion: number;
}

export interface DisasterEvent {
  id: string;
  type: 'fire' | 'flood' | 'accident' | 'construction' | 'crowd';
  center: Position;
  radius: number;
  severity: number;
  active: boolean;
}

export interface TrafficPrediction {
  cell: Position;
  predictedCongestion: number;
  confidence: number;
  timeHorizon: number;
}

export interface SimulationState {
  isRunning: boolean;
  speed: number;
  step: number;
  selectedAlgorithm: AlgorithmName;
  showHeatmap: boolean;
  showPredictions: boolean;
  showExplored: boolean;
  mode: '2d' | '3d';
  error: string | null;
}

export interface GridConfig {
  rows: number;
  cols: number;
  cellSize: number;
}

export interface HybridDecision {
  selectedAlgorithm: AlgorithmName;
  reasoning: string;
  confidence: number;
  estimatedTime: number;
  estimatedNodes: number;
}

