import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey, manhattanDistance } from '../utils/grid';

interface QueueItem {
  pos: Position;
  f: number;
  g: number;
  h: number;
}

export function astar(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const openSet = new Set<string>();
  const closedSet = new Set<string>();
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const exploredNodes: Position[] = [];

  const startKey = positionKey(start);
  gScore.set(startKey, 0);
  fScore.set(startKey, manhattanDistance(start, end));
  parent.set(startKey, null);
  openSet.add(startKey);
  memoryUsed += 4;

  const openList: QueueItem[] = [
    { pos: start, f: manhattanDistance(start, end), g: 0, h: manhattanDistance(start, end) },
  ];

  while (openList.length > 0) {
    openList.sort((a, b) => a.f - b.f);
    const current = openList.shift()!;
    const currentKey = positionKey(current.pos);

    if (closedSet.has(currentKey)) continue;
    closedSet.add(currentKey);
    openSet.delete(currentKey);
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
        pathLength: path.length,
        memoryUsed: memoryUsed + openSet.size + closedSet.size + gScore.size + fScore.size + parent.size,
        algorithm: 'astar',
      };
    }

    const neighbors = getNeighbors4(grid, current.pos);
    for (const neighbor of neighbors) {
      const neighborKey = positionKey(neighbor);
      if (closedSet.has(neighborKey)) continue;

      const cell = grid[neighbor.y][neighbor.x];
      if (!isWalkable(cell)) continue;

      const tentativeG = (gScore.get(currentKey) ?? Infinity) + cell.weight;

      if (tentativeG < (gScore.get(neighborKey) ?? Infinity)) {
        parent.set(neighborKey, currentKey);
        gScore.set(neighborKey, tentativeG);
        const h = manhattanDistance(neighbor, end);
        fScore.set(neighborKey, tentativeG + h);

        if (!openSet.has(neighborKey)) {
          openSet.add(neighborKey);
          openList.push({ pos: neighbor, f: tentativeG + h, g: tentativeG, h });
          memoryUsed += 3;
        }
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
    memoryUsed: memoryUsed + openSet.size + closedSet.size + gScore.size + fScore.size + parent.size,
    algorithm: 'astar',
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

