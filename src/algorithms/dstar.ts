import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey, manhattanDistance } from '../utils/grid';

interface DStarNode {
  pos: Position;
  g: number;
  rhs: number;
  key: [number, number];
}

export function dstar(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const rows = grid.length;
  const cols = grid[0].length;
  const openSet = new Map<string, DStarNode>();
  const gScore = new Map<string, number>();
  const rhsScore = new Map<string, number>();
  const parent = new Map<string, string | null>();
  const exploredNodes: Position[] = [];

  const endKey = positionKey(end);
  gScore.set(endKey, Infinity);
  rhsScore.set(endKey, 0);
  parent.set(endKey, null);

  const initialNode: DStarNode = {
    pos: end,
    g: Infinity,
    rhs: 0,
    key: calculateKey(end, 0, Infinity, start),
  };
  openSet.set(endKey, initialNode);
  memoryUsed += 5;

  while (openSet.size > 0) {
    const entries = Array.from(openSet.entries());
    entries.sort((a, b) => compareKeys(a[1].key, b[1].key));
    const [currentKey, current] = entries[0];

    nodesExplored++;
    exploredNodes.push(current.pos);

    const currentG = gScore.get(currentKey) ?? Infinity;
    const currentRhs = rhsScore.get(currentKey) ?? Infinity;

    if (currentG > currentRhs) {
      gScore.set(currentKey, currentRhs);
      openSet.delete(currentKey);

      const neighbors = getNeighbors4(grid, current.pos);
      for (const neighbor of neighbors) {
        const neighborKey = positionKey(neighbor);
        const cell = grid[neighbor.y][neighbor.x];
        if (!isWalkable(cell)) continue;

        if (neighborKey !== endKey) {
          const oldRhs = rhsScore.get(neighborKey) ?? Infinity;
          const newRhs = currentRhs + cell.weight;
          if (newRhs < oldRhs) {
            rhsScore.set(neighborKey, newRhs);
            parent.set(neighborKey, currentKey);
            updateVertex(neighbor, gScore, rhsScore, openSet, start);
            memoryUsed += 2;
          }
        }
      }
    } else {
      gScore.set(currentKey, Infinity);
      updateVertex(current.pos, gScore, rhsScore, openSet, start);

      const neighbors = getNeighbors4(grid, current.pos);
      for (const neighbor of neighbors) {
        const neighborKey = positionKey(neighbor);
        const cell = grid[neighbor.y][neighbor.x];
        if (!isWalkable(cell)) continue;

        if ((parent.get(neighborKey) ?? null) === currentKey) {
          if (neighborKey !== endKey) {
            let minRhs = Infinity;
            let bestParent: string | null = null;

            const neighborNeighbors = getNeighbors4(grid, neighbor);
            for (const nn of neighborNeighbors) {
              const nnKey = positionKey(nn);
              const nnCell = grid[nn.y][nn.x];
              if (!isWalkable(nnCell)) continue;

              const nnG = gScore.get(nnKey) ?? Infinity;
              const candidate = nnG + nnCell.weight;
              if (candidate < minRhs) {
                minRhs = candidate;
                bestParent = nnKey;
              }
            }

            rhsScore.set(neighborKey, minRhs);
            parent.set(neighborKey, bestParent);
          }
          updateVertex(neighbor, gScore, rhsScore, openSet, start);
        }
      }
    }

    const startKey = positionKey(start);
    const startG = gScore.get(startKey) ?? Infinity;
    const startRhs = rhsScore.get(startKey) ?? Infinity;

    if (startG === startRhs && startG !== Infinity) {
      break;
    }
  }

  const startKey = positionKey(start);
  if ((gScore.get(startKey) ?? Infinity) !== Infinity) {
    const path = reconstructPath(parent, start);
    const endTime = performance.now();
    return {
      path,
      exploredNodes,
      timeMs: endTime - startTime,
      nodesExplored,
      pathLength: path.length,
      memoryUsed: memoryUsed + gScore.size + rhsScore.size + openSet.size + parent.size,
      algorithm: 'dstar',
    };
  }

  const endTime = performance.now();
  return {
    path: [],
    exploredNodes,
    timeMs: endTime - startTime,
    nodesExplored,
    pathLength: 0,
    memoryUsed: memoryUsed + gScore.size + rhsScore.size + openSet.size + parent.size,
    algorithm: 'dstar',
  };
}

function calculateKey(
  pos: Position,
  rhs: number,
  g: number,
  start: Position
): [number, number] {
  const k1 = Math.min(rhs, g) + manhattanDistance(pos, start);
  const k2 = Math.min(rhs, g);
  return [k1, k2];
}

function compareKeys(a: [number, number], b: [number, number]): number {
  if (a[0] !== b[0]) return a[0] - b[0];
  return a[1] - b[1];
}

function updateVertex(
  pos: Position,
  gScore: Map<string, number>,
  rhsScore: Map<string, number>,
  openSet: Map<string, DStarNode>,
  start: Position
) {
  const key = positionKey(pos);
  const g = gScore.get(key) ?? Infinity;
  const rhs = rhsScore.get(key) ?? Infinity;

  if (g !== rhs) {
    const node: DStarNode = {
      pos,
      g,
      rhs,
      key: calculateKey(pos, rhs, g, start),
    };
    openSet.set(key, node);
  } else {
    openSet.delete(key);
  }
}

function reconstructPath(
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

