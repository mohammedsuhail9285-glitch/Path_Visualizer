import { Position, Cell, AlgorithmResult } from '../types';
import { isWalkable, positionKey, parsePositionKey, getNeighbors8, octileDistance, isValidPosition } from '../utils/grid';

interface Node {
  pos: Position;
  g: number;
  f: number;
}

export function jps(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const openList: Node[] = [{ pos: start, g: 0, f: octileDistance(start, end) }];
  const closedSet = new Set<string>();
  const parent = new Map<string, string | null>();
  const gScore = new Map<string, number>();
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
        algorithm: 'jps',
      };
    }

    const jumpPoints = identifySuccessors(grid, current.pos, end, parent);
    for (const jp of jumpPoints) {
      const jpKey = positionKey(jp.pos);
      if (closedSet.has(jpKey)) continue;

      const tentativeG = (gScore.get(currentKey) ?? Infinity) + jp.g;
      if (tentativeG < (gScore.get(jpKey) ?? Infinity)) {
        gScore.set(jpKey, tentativeG);
        parent.set(jpKey, currentKey);
        const f = tentativeG + octileDistance(jp.pos, end);
        openList.push({ pos: jp.pos, g: tentativeG, f });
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
    algorithm: 'jps',
  };
}

function identifySuccessors(
  grid: Cell[][],
  current: Position,
  end: Position,
  parent: Map<string, string | null>
): { pos: Position; g: number }[] {
  const successors: { pos: Position; g: number }[] = [];
  const neighbors = pruneNeighbors(grid, current, parent);

  for (const neighbor of neighbors) {
    const jumpPoint = jump(grid, current, neighbor, end);
    if (jumpPoint) {
      const dist = octileDistance(current, jumpPoint);
      successors.push({ pos: jumpPoint, g: dist });
    }
  }

  return successors;
}

function pruneNeighbors(
  grid: Cell[][],
  current: Position,
  parent: Map<string, string | null>
): Position[] {
  const currentKey = positionKey(current);
  const parentKey = parent.get(currentKey);

  if (!parentKey) {
    return getNeighbors8(grid, current).filter(
      (n) => isWalkable(grid[n.y][n.x])
    );
  }

  const parentPos = parsePositionKey(parentKey);
  const dx = Math.sign(current.x - parentPos.x);
  const dy = Math.sign(current.y - parentPos.y);

  const neighbors: Position[] = [];

  // Natural neighbors
  if (dx !== 0 && dy !== 0) {
    // Diagonal
    const natural = [
      { x: current.x + dx, y: current.y + dy },
      { x: current.x, y: current.y + dy },
      { x: current.x + dx, y: current.y },
    ];
    for (const n of natural) {
      if (isValidPosition(grid, n.x, n.y) && isWalkable(grid[n.y][n.x])) {
        neighbors.push(n);
      }
    }
  } else if (dx !== 0) {
    // Horizontal
    const n = { x: current.x + dx, y: current.y };
    if (isValidPosition(grid, n.x, n.y) && isWalkable(grid[n.y][n.x])) {
      neighbors.push(n);
    }
  } else {
    // Vertical
    const n = { x: current.x, y: current.y + dy };
    if (isValidPosition(grid, n.x, n.y) && isWalkable(grid[n.y][n.x])) {
      neighbors.push(n);
    }
  }

  // Forced neighbors
  const forced = getForcedNeighbors(grid, current, dx, dy);
  neighbors.push(...forced);

  return neighbors;
}

function getForcedNeighbors(
  grid: Cell[][],
  current: Position,
  dx: number,
  dy: number
): Position[] {
  const forced: Position[] = [];

  if (dx !== 0 && dy !== 0) {
    // Diagonal forced neighbors
    const checks = [
      { x: current.x - dx, y: current.y, nx: current.x - dx, ny: current.y + dy },
      { x: current.x, y: current.y - dy, nx: current.x + dx, ny: current.y - dy },
    ];
    for (const check of checks) {
      if (
        isValidPosition(grid, check.x, check.y) &&
        !isWalkable(grid[check.y][check.x]) &&
        isValidPosition(grid, check.nx, check.ny) &&
        isWalkable(grid[check.ny][check.nx])
      ) {
        forced.push({ x: check.nx, y: check.ny });
      }
    }
  } else if (dx !== 0) {
    // Horizontal forced neighbors
    const checks = [
      { y: current.y + 1, nx: current.x + dx, ny: current.y + 1 },
      { y: current.y - 1, nx: current.x + dx, ny: current.y - 1 },
    ];
    for (const check of checks) {
      if (
        isValidPosition(grid, current.x, check.y) &&
        !isWalkable(grid[check.y][current.x]) &&
        isValidPosition(grid, check.nx, check.ny) &&
        isWalkable(grid[check.ny][check.nx])
      ) {
        forced.push({ x: check.nx, y: check.ny });
      }
    }
  } else {
    // Vertical forced neighbors
    const checks = [
      { x: current.x + 1, nx: current.x + 1, ny: current.y + dy },
      { x: current.x - 1, nx: current.x - 1, ny: current.y + dy },
    ];
    for (const check of checks) {
      if (
        isValidPosition(grid, check.x, current.y) &&
        !isWalkable(grid[current.y][check.x]) &&
        isValidPosition(grid, check.nx, check.ny) &&
        isWalkable(grid[check.ny][check.nx])
      ) {
        forced.push({ x: check.nx, y: check.ny });
      }
    }
  }

  return forced;
}

function jump(
  grid: Cell[][],
  current: Position,
  neighbor: Position,
  end: Position
): Position | null {
  const dx = Math.sign(neighbor.x - current.x);
  const dy = Math.sign(neighbor.y - current.y);
  let x = neighbor.x;
  let y = neighbor.y;

  while (isValidPosition(grid, x, y) && isWalkable(grid[y][x])) {
    if (x === end.x && y === end.y) {
      return { x, y };
    }

    // Check for forced neighbors
    if (dx !== 0 && dy !== 0) {
      if (
        (isValidPosition(grid, x - dx, y) && !isWalkable(grid[y][x - dx]) &&
         isValidPosition(grid, x - dx, y + dy) && isWalkable(grid[y + dy][x - dx])) ||
        (isValidPosition(grid, x, y - dy) && !isWalkable(grid[y - dy][x]) &&
         isValidPosition(grid, x + dx, y - dy) && isWalkable(grid[y - dy][x + dx]))
      ) {
        return { x, y };
      }

      // Check horizontal and vertical
      if (jump(grid, { x, y }, { x: x + dx, y }, end) ||
          jump(grid, { x, y }, { x, y: y + dy }, end)) {
        return { x, y };
      }
    } else if (dx !== 0) {
      if (
        (isValidPosition(grid, x, y + 1) && !isWalkable(grid[y + 1][x]) &&
         isValidPosition(grid, x + dx, y + 1) && isWalkable(grid[y + 1][x + dx])) ||
        (isValidPosition(grid, x, y - 1) && !isWalkable(grid[y - 1][x]) &&
         isValidPosition(grid, x + dx, y - 1) && isWalkable(grid[y - 1][x + dx]))
      ) {
        return { x, y };
      }
    } else {
      if (
        (isValidPosition(grid, x + 1, y) && !isWalkable(grid[y][x + 1]) &&
         isValidPosition(grid, x + 1, y + dy) && isWalkable(grid[y + dy][x + 1])) ||
        (isValidPosition(grid, x - 1, y) && !isWalkable(grid[y][x - 1]) &&
         isValidPosition(grid, x - 1, y + dy) && isWalkable(grid[y + dy][x - 1]))
      ) {
        return { x, y };
      }
    }

    x += dx;
    y += dy;
  }

  return null;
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

