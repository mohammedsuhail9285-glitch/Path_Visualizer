import { Position, Cell, AlgorithmName, HybridDecision } from '../types';
import { bfs } from './bfs';
import { dfs } from './dfs';
import { dijkstra } from './dijkstra';
import { astar } from './astar';
import { bidirectionalBfs } from './bidirectionalBfs';
import { greedy } from './greedy';
import { bellmanFord } from './bellmanFord';
import { jps } from './jps';
import { dstar } from './dstar';
import { thetaStar } from './thetaStar';
import { aco } from './aco';
import { genetic } from './genetic';

const algorithmFunctions: Record<AlgorithmName, (grid: Cell[][], start: Position, end: Position) => any> = {
  bfs,
  dfs,
  dijkstra,
  astar,
  'bidirectional-bfs': bidirectionalBfs,
  greedy,
  'bellman-ford': bellmanFord,
  jps,
  dstar,
  'theta-star': thetaStar,
  aco,
  genetic,
  hybrid: astar, // Fallback
};

export function runAlgorithm(
  algorithm: AlgorithmName,
  grid: Cell[][],
  start: Position,
  end: Position
) {
  const fn = algorithmFunctions[algorithm];
  if (!fn) throw new Error(`Unknown algorithm: ${algorithm}`);
  return fn(grid, start, end);
}

export function selectHybridAlgorithm(
  grid: Cell[][],
  start: Position,
  end: Position,
  trafficDensity: number,
  hasDynamicObstacles: boolean,
  isEmergency: boolean
): HybridDecision {
  const rows = grid.length;
  const cols = grid[0].length;
  const totalCells = rows * cols;
  const distance = Math.abs(start.x - end.x) + Math.abs(start.y - end.y);

  // Calculate obstacle density
  let obstacleCount = 0;
  for (const row of grid) {
    for (const cell of row) {
      if (cell.weight === Infinity || cell.type === 'building' || cell.type === 'water') {
        obstacleCount++;
      }
    }
  }
  const obstacleDensity = obstacleCount / totalCells;

  // Decision logic
  let selected: AlgorithmName = 'astar';
  let reasoning = '';
  let confidence = 0.8;
  let estimatedTime = 0;
  let estimatedNodes = 0;

  if (isEmergency && hasDynamicObstacles) {
    selected = 'dstar';
    reasoning = 'Emergency situation with dynamic obstacles requires D* Lite for fast replanning';
    confidence = 0.95;
    estimatedTime = distance * 0.5;
    estimatedNodes = totalCells * 0.3;
  } else if (totalCells < 400 && obstacleDensity < 0.3) {
    selected = 'bfs';
    reasoning = 'Small simple grid with few obstacles - BFS is optimal and memory efficient';
    confidence = 0.9;
    estimatedTime = distance * 0.3;
    estimatedNodes = totalCells * 0.4;
  } else if (trafficDensity > 0.6 && !isEmergency) {
    selected = 'aco';
    reasoning = 'High traffic density benefits from Ant Colony Optimization swarm intelligence';
    confidence = 0.85;
    estimatedTime = distance * 2;
    estimatedNodes = totalCells * 0.8;
  } else if (hasDynamicObstacles && totalCells > 1000) {
    selected = 'dstar';
    reasoning = 'Large dynamic environment - D* Lite efficiently handles changing costs';
    confidence = 0.9;
    estimatedTime = distance * 0.8;
    estimatedNodes = totalCells * 0.4;
  } else if (obstacleDensity > 0.5 && distance > 20) {
    selected = 'jps';
    reasoning = 'High obstacle density with long distance - Jump Point Search prunes effectively';
    confidence = 0.88;
    estimatedTime = distance * 0.4;
    estimatedNodes = totalCells * 0.25;
  } else if (totalCells > 2000) {
    selected = 'bidirectional-bfs';
    reasoning = 'Very large grid - Bidirectional search reduces explored area exponentially';
    confidence = 0.87;
    estimatedTime = distance * 0.3;
    estimatedNodes = totalCells * 0.3;
  } else if (trafficDensity > 0.4) {
    selected = 'dijkstra';
    reasoning = 'Moderate traffic requires weighted pathfinding - Dijkstra is reliable';
    confidence = 0.92;
    estimatedTime = distance * 0.6;
    estimatedNodes = totalCells * 0.5;
  } else {
    selected = 'astar';
    reasoning = 'General purpose scenario - A* provides optimal balance of speed and accuracy';
    confidence = 0.95;
    estimatedTime = distance * 0.4;
    estimatedNodes = totalCells * 0.35;
  }

  return {
    selectedAlgorithm: selected,
    reasoning,
    confidence,
    estimatedTime,
    estimatedNodes,
  };
}

export interface ComparisonResults {
  results: ReturnType<typeof runAlgorithm>[];
  failures: { algorithm: AlgorithmName; error: string }[];
}

export function compareAllAlgorithms(
  grid: Cell[][],
  start: Position,
  end: Position
): ComparisonResults {
  const algorithms: AlgorithmName[] = [
    'bfs', 'dfs', 'dijkstra', 'astar', 'bidirectional-bfs',
    'greedy', 'bellman-ford', 'jps', 'dstar', 'theta-star',
  ];

  const results: ReturnType<typeof runAlgorithm>[] = [];
  const failures: { algorithm: AlgorithmName; error: string }[] = [];
  for (const algo of algorithms) {
    try {
      const result = runAlgorithm(algo, grid, start, end);
      results.push(result);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unknown error';
      console.warn(`Algorithm ${algo} failed: ${message}`);
      failures.push({ algorithm: algo, error: message });
    }
  }

  if (results.length === 0 && failures.length > 0) {
    throw new Error(
      `All algorithms failed: ${failures.map((f) => `${f.algorithm} (${f.error})`).join(', ')}`
    );
  }

  return { results, failures };
}

