import { Position, AlgorithmName, AlgorithmResult } from '../types';
import { positionKey, parsePositionKey } from '../utils/grid';

/**
 * Reconstructs a path from a parent map by backtracking from end to start.
 * Used by BFS, DFS, Dijkstra, A*, Greedy, Bellman-Ford, JPS, and Theta*.
 */
export function reconstructPath(
  parent: Map<string, string | null>,
  end: Position
): Position[] {
  const path: Position[] = [];
  let current: string | null = positionKey(end);

  while (current !== null) {
    path.unshift(parsePositionKey(current));
    current = parent.get(current) ?? null;
  }

  return path;
}

/**
 * Reconstructs a path by following the parent map forward (push instead of unshift).
 * Used by D* Lite which searches backward from end to start.
 */
export function reconstructPathForward(
  parent: Map<string, string | null>,
  start: Position
): Position[] {
  const path: Position[] = [];
  let current: string | null = positionKey(start);

  while (current !== null) {
    path.push(parsePositionKey(current));
    current = parent.get(current) ?? null;
  }

  return path;
}

interface ResultParams {
  path: Position[];
  exploredNodes: Position[];
  startTime: number;
  nodesExplored: number;
  memoryUsed: number;
  algorithm: AlgorithmName;
}

export function buildResult({
  path,
  exploredNodes,
  startTime,
  nodesExplored,
  memoryUsed,
  algorithm,
}: ResultParams): AlgorithmResult {
  return {
    path,
    exploredNodes,
    timeMs: performance.now() - startTime,
    nodesExplored,
    pathLength: path.length,
    memoryUsed,
    algorithm,
  };
}

export function buildEmptyResult({
  exploredNodes,
  startTime,
  nodesExplored,
  memoryUsed,
  algorithm,
}: Omit<ResultParams, 'path' | 'pathLength'>): AlgorithmResult {
  return {
    path: [],
    exploredNodes,
    timeMs: performance.now() - startTime,
    nodesExplored,
    pathLength: 0,
    memoryUsed,
    algorithm,
  };
}
