import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey } from '../utils/grid';

interface QueueItem {
  pos: Position;
  distance: number;
}

export function dijkstra(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const rows = grid.length;
  const cols = grid[0].length;
  const distances = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const visited = new Set<string>();
  const exploredNodes: Position[] = [];

  const startKey = positionKey(start);
  distances.set(startKey, 0);
  parent.set(startKey, null);
  memoryUsed += 2;

  const priorityQueue: QueueItem[] = [{ pos: start, distance: 0 }];

  while (priorityQueue.length > 0) {
    priorityQueue.sort((a, b) => a.distance - b.distance);
    const current = priorityQueue.shift()!;
    const currentKey = positionKey(current.pos);

    if (visited.has(currentKey)) continue;
    visited.add(currentKey);
    nodesExplored++;
    exploredNodes.push(current.pos);

    if (current.pos.x === end.x && current.pos.y === end.y) {
      const path = reconstructPath(parent, end);
      const endTime = performance.now();
      return {
        path,
        exploredNodes,
        timeMs: endTime - startTime,
        nodesExplored,
        pathLength: path.reduce((sum, _, i) => {
          if (i === 0) return 0;
          return sum + 1;
        }, 0),
        memoryUsed: memoryUsed + distances.size + parent.size + visited.size,
        algorithm: 'dijkstra',
      };
    }

    const neighbors = getNeighbors4(grid, current.pos);
    for (const neighbor of neighbors) {
      const neighborKey = positionKey(neighbor);
      if (visited.has(neighborKey)) continue;

      const cell = grid[neighbor.y][neighbor.x];
      if (!isWalkable(cell)) continue;

      const newDistance = (distances.get(currentKey) ?? Infinity) + cell.weight;

      if (newDistance < (distances.get(neighborKey) ?? Infinity)) {
        distances.set(neighborKey, newDistance);
        parent.set(neighborKey, currentKey);
        priorityQueue.push({ pos: neighbor, distance: newDistance });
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
    memoryUsed: memoryUsed + distances.size + parent.size + visited.size,
    algorithm: 'dijkstra',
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

