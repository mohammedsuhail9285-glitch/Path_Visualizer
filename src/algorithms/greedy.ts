import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, manhattanDistance } from '../utils/grid';
import { reconstructPath, buildResult, buildEmptyResult } from './shared';

interface QueueItem {
  pos: Position;
  h: number;
}

export function greedy(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const visited = new Set<string>();
  const parent = new Map<string, string | null>();
  const exploredNodes: Position[] = [];

  const startKey = positionKey(start);
  visited.add(startKey);
  parent.set(startKey, null);
  memoryUsed += 2;

  const openList: QueueItem[] = [
    { pos: start, h: manhattanDistance(start, end) },
  ];

  while (openList.length > 0) {
    openList.sort((a, b) => a.h - b.h);
    const current = openList.shift()!;
    const currentKey = positionKey(current.pos);

    nodesExplored++;
    exploredNodes.push(current.pos);

    if (current.pos.x === end.x && current.pos.y === end.y) {
      const path = reconstructPath(parent, end);
      return buildResult({
        path,
        exploredNodes,
        startTime,
        nodesExplored,
        memoryUsed: memoryUsed + visited.size + parent.size,
        algorithm: 'greedy',
      });
    }

    const neighbors = getNeighbors4(grid, current.pos);
    for (const neighbor of neighbors) {
      const neighborKey = positionKey(neighbor);
      if (visited.has(neighborKey)) continue;

      const cell = grid[neighbor.y][neighbor.x];
      if (!isWalkable(cell)) continue;

      visited.add(neighborKey);
      parent.set(neighborKey, currentKey);
      openList.push({ pos: neighbor, h: manhattanDistance(neighbor, end) });
      memoryUsed += 2;
    }
  }

  return buildEmptyResult({
    exploredNodes,
    startTime,
    nodesExplored,
    memoryUsed: memoryUsed + visited.size + parent.size,
    algorithm: 'greedy',
  });
}
