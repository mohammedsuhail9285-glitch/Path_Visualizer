import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey } from '../utils/grid';

export function bellmanFord(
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
  const exploredNodes: Position[] = [];

  // Initialize
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      distances.set(positionKey({ x, y }), Infinity);
    }
  }

  const startKey = positionKey(start);
  distances.set(startKey, 0);
  parent.set(startKey, null);
  memoryUsed += rows * cols * 2;

  const allEdges: { from: string; to: string; weight: number }[] = [];

  // Build edge list
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const from = { x, y };
      const fromKey = positionKey(from);
      const neighbors = getNeighbors4(grid, from);
      for (const neighbor of neighbors) {
        const cell = grid[neighbor.y][neighbor.x];
        if (isWalkable(cell)) {
          allEdges.push({
            from: fromKey,
            to: positionKey(neighbor),
            weight: cell.weight,
          });
        }
      }
    }
  }

  const vertexCount = rows * cols;

  // Relax edges
  for (let i = 0; i < vertexCount - 1; i++) {
    let updated = false;
    for (const edge of allEdges) {
      const fromDist = distances.get(edge.from) ?? Infinity;
      const toDist = distances.get(edge.to) ?? Infinity;
      if (fromDist !== Infinity && fromDist + edge.weight < toDist) {
        distances.set(edge.to, fromDist + edge.weight);
        parent.set(edge.to, edge.from);
        updated = true;
      }
    }
    if (!updated) break;
  }

  // Check for negative cycles (not applicable with positive weights, but kept for completeness)
  for (const edge of allEdges) {
    const fromDist = distances.get(edge.from) ?? Infinity;
    const toDist = distances.get(edge.to) ?? Infinity;
    if (fromDist !== Infinity && fromDist + edge.weight < toDist) {
      // Negative cycle detected
      break;
    }
  }

  // Reconstruct path
  const endKey = positionKey(end);
  if ((distances.get(endKey) ?? Infinity) !== Infinity) {
    const path = reconstructPath(parent, end);
    
    // Mark explored nodes
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const key = positionKey({ x, y });
        if ((distances.get(key) ?? Infinity) !== Infinity) {
          nodesExplored++;
          exploredNodes.push({ x, y });
        }
      }
    }

    const endTime = performance.now();
    return {
      path,
      exploredNodes,
      timeMs: endTime - startTime,
      nodesExplored,
      pathLength: path.length,
      memoryUsed: memoryUsed + distances.size + parent.size,
      algorithm: 'bellman-ford',
    };
  }

  const endTime = performance.now();
  return {
    path: [],
    exploredNodes,
    timeMs: endTime - startTime,
    nodesExplored,
    pathLength: 0,
    memoryUsed: memoryUsed + distances.size + parent.size,
    algorithm: 'bellman-ford',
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

