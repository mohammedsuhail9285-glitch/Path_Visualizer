import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey } from '../utils/grid';

export function bidirectionalBfs(
  grid: Cell[][],
  start: Position,
  end: Position
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  if (start.x === end.x && start.y === end.y) {
    return {
      path: [start],
      exploredNodes: [start],
      timeMs: 0,
      nodesExplored: 1,
      pathLength: 1,
      memoryUsed: 1,
      algorithm: 'bidirectional-bfs',
    };
  }

  const forwardVisited = new Set<string>();
  const backwardVisited = new Set<string>();
  const forwardParent = new Map<string, string | null>();
  const backwardParent = new Map<string, string | null>();
  const forwardQueue: Position[] = [start];
  const backwardQueue: Position[] = [end];
  const exploredNodes: Position[] = [];

  forwardVisited.add(positionKey(start));
  backwardVisited.add(positionKey(end));
  forwardParent.set(positionKey(start), null);
  backwardParent.set(positionKey(end), null);
  memoryUsed += 6;

  let meetingPoint: string | null = null;

  while (forwardQueue.length > 0 && backwardQueue.length > 0) {
    // Forward search
    const forwardCurrent = forwardQueue.shift()!;
    nodesExplored++;
    exploredNodes.push(forwardCurrent);

    const forwardNeighbors = getNeighbors4(grid, forwardCurrent);
    for (const neighbor of forwardNeighbors) {
      const key = positionKey(neighbor);
      if (!forwardVisited.has(key) && isWalkable(grid[neighbor.y][neighbor.x])) {
        forwardVisited.add(key);
        forwardParent.set(key, positionKey(forwardCurrent));
        forwardQueue.push(neighbor);
        memoryUsed += 2;

        if (backwardVisited.has(key)) {
          meetingPoint = key;
          break;
        }
      }
    }

    if (meetingPoint) break;

    // Backward search
    const backwardCurrent = backwardQueue.shift()!;
    nodesExplored++;
    exploredNodes.push(backwardCurrent);

    const backwardNeighbors = getNeighbors4(grid, backwardCurrent);
    for (const neighbor of backwardNeighbors) {
      const key = positionKey(neighbor);
      if (!backwardVisited.has(key) && isWalkable(grid[neighbor.y][neighbor.x])) {
        backwardVisited.add(key);
        backwardParent.set(key, positionKey(backwardCurrent));
        backwardQueue.push(neighbor);
        memoryUsed += 2;

        if (forwardVisited.has(key)) {
          meetingPoint = key;
          break;
        }
      }
    }

    if (meetingPoint) break;
  }

  if (meetingPoint) {
    const path = reconstructBidirectionalPath(
      forwardParent,
      backwardParent,
      meetingPoint
    );
    const endTime = performance.now();
    return {
      path,
      exploredNodes,
      timeMs: endTime - startTime,
      nodesExplored,
      pathLength: path.length,
      memoryUsed: memoryUsed + forwardVisited.size + backwardVisited.size + forwardParent.size + backwardParent.size,
      algorithm: 'bidirectional-bfs',
    };
  }

  const endTime = performance.now();
  return {
    path: [],
    exploredNodes,
    timeMs: endTime - startTime,
    nodesExplored,
    pathLength: 0,
    memoryUsed: memoryUsed + forwardVisited.size + backwardVisited.size + forwardParent.size + backwardParent.size,
    algorithm: 'bidirectional-bfs',
  };
}

function reconstructBidirectionalPath(
  forwardParent: Map<string, string | null>,
  backwardParent: Map<string, string | null>,
  meetingPoint: string
): Position[] {
  const forwardPath: Position[] = [];
  let current: string | null = meetingPoint;

  while (current !== null) {
    forwardPath.unshift(parsePositionKey(current));
    current = forwardParent.get(current) ?? null;
  }

  const backwardPath: Position[] = [];
  current = backwardParent.get(meetingPoint) ?? null;

  while (current !== null) {
    backwardPath.push(parsePositionKey(current));
    current = backwardParent.get(current) ?? null;
  }

  return [...forwardPath, ...backwardPath];
}

