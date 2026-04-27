import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey, cloneGrid } from '../utils/grid';

export function bfs(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const rows = grid.length;
  const cols = grid[0].length;
  const visited = new Set<string>();
  const queue: Position[] = [start];
  const parent = new Map<string, string | null>();
  const exploredNodes: Position[] = [];

  visited.add(positionKey(start));
  parent.set(positionKey(start), null);
  memoryUsed += 3;

  while (queue.length > 0) {
    const current = queue.shift()!;
    nodesExplored++;
    exploredNodes.push(current);

    if (current.x === end.x && current.y === end.y) {
      const path = reconstructPath(parent, end);
      const endTime = performance.now();
      return {
        path,
        exploredNodes,
        timeMs: endTime - startTime,
        nodesExplored,
        pathLength: path.length,
        memoryUsed: memoryUsed + visited.size + parent.size,
        algorithm: 'bfs',
      };
    }

    const neighbors = getNeighbors4(grid, current);
    for (const neighbor of neighbors) {
      const key = positionKey(neighbor);
      if (!visited.has(key) && isWalkable(grid[neighbor.y][neighbor.x])) {
        visited.add(key);
        parent.set(key, positionKey(current));
        queue.push(neighbor);
        memoryUsed += 2;
      }
    }
  }

  const endTime = performance.now();
  return {
    path: [],
    exploredNodes,
    timeMs: endTime - startTime,
    nodesExplored,
    pathLength: 0,
    memoryUsed: memoryUsed + visited.size + parent.size,
    algorithm: 'bfs',
  };
}

function reconstructPath(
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

