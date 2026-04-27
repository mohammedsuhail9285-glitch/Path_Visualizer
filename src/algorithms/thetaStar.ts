import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors8, isWalkable, positionKey, parsePositionKey, euclideanDistance } from '../utils/grid';

interface ThetaNode {
  pos: Position;
  g: number;
  f: number;
}

export function thetaStar(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const openList: ThetaNode[] = [{ pos: start, g: 0, f: euclideanDistance(start, end) }];
  const closedSet = new Set<string>();
  const gScore = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const exploredNodes: Position[] = [];

  const startKey = positionKey(start);
  gScore.set(startKey, 0);
  parent.set(startKey, null);
  memoryUsed += 3;

  while (openList.length > 0) {
    openList.sort((a, b) => a.f - b.f);
    const current = openList.shift()!;
    const currentKey = positionKey(current.pos);

    if (closedSet.has(currentKey)) continue;
    closedSet.add(currentKey);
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
        memoryUsed: memoryUsed + openList.length + closedSet.size + gScore.size + parent.size,
        algorithm: 'theta-star',
      };
    }

    const neighbors = getNeighbors8(grid, current.pos);
    for (const neighbor of neighbors) {
      const neighborKey = positionKey(neighbor);
      if (closedSet.has(neighborKey)) continue;

      const cell = grid[neighbor.y][neighbor.x];
      if (!isWalkable(cell)) continue;

      const parentKey = parent.get(currentKey);
      let newG: number;

      if (parentKey && hasLineOfSight(grid, parsePositionKey(parentKey), neighbor)) {
        const parentG = gScore.get(parentKey) ?? Infinity;
        newG = parentG + euclideanDistance(parsePositionKey(parentKey), neighbor);
        if (newG < (gScore.get(neighborKey) ?? Infinity)) {
          parent.set(neighborKey, parentKey);
        }
      } else {
        const currentG = gScore.get(currentKey) ?? Infinity;
        newG = currentG + euclideanDistance(current.pos, neighbor) * cell.weight;
        if (newG < (gScore.get(neighborKey) ?? Infinity)) {
          parent.set(neighborKey, currentKey);
        }
      }

      if (newG < (gScore.get(neighborKey) ?? Infinity)) {
        gScore.set(neighborKey, newG);
        const f = newG + euclideanDistance(neighbor, end);
        openList.push({ pos: neighbor, g: newG, f });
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
    memoryUsed: memoryUsed + openList.length + closedSet.size + gScore.size + parent.size,
    algorithm: 'theta-star',
  };
}

function hasLineOfSight(grid: Cell[][], from: Position, to: Position): boolean {
  let x0 = from.x;
  let y0 = from.y;
  const x1 = to.x;
  const y1 = to.y;

  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (true) {
    if (!isWalkable(grid[y0][x0])) return false;
    if (x0 === x1 && y0 === y1) return true;

    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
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

