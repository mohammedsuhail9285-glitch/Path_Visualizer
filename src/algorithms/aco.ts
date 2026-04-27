import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey, manhattanDistance } from '../utils/grid';

interface Ant {
  path: Position[];
  visited: Set<string>;
  current: Position;
}

export function aco(
  grid: Cell[][],
  start: Position,
  end: Position,
  options: {
    antCount?: number;
    iterations?: number;
    alpha?: number;
    beta?: number;
    evaporation?: number;
    q?: number;
  } = {}
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const {
    antCount = 30,
    iterations = 50,
    alpha = 1,
    beta = 3,
    evaporation = 0.5,
    q = 100,
  } = options;

  const rows = grid.length;
  const cols = grid[0].length;
  const exploredNodes: Position[] = [];

  // Initialize pheromones
  const pheromones = new Map<string, number>();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (isWalkable(grid[y][x])) {
        pheromones.set(positionKey({ x, y }), 1);
      }
    }
  }
  memoryUsed += pheromones.size;

  let bestPath: Position[] = [];
  let bestLength = Infinity;

  for (let iter = 0; iter < iterations; iter++) {
    const ants: Ant[] = [];

    for (let i = 0; i < antCount; i++) {
      const ant: Ant = {
        path: [start],
        visited: new Set([positionKey(start)]),
        current: start,
      };

      while (ant.current.x !== end.x || ant.current.y !== end.y) {
        const neighbors = getNeighbors4(grid, ant.current).filter(
          (n) => isWalkable(grid[n.y][n.x]) && !ant.visited.has(positionKey(n))
        );

        if (neighbors.length === 0) break;

        // Calculate probabilities
        const probabilities: { pos: Position; prob: number }[] = [];
        let totalProb = 0;

        for (const neighbor of neighbors) {
          const key = positionKey(neighbor);
          const pheromone = Math.pow(pheromones.get(key) ?? 1, alpha);
          const heuristic = Math.pow(1 / (manhattanDistance(neighbor, end) + 1), beta);
          const prob = pheromone * heuristic;
          probabilities.push({ pos: neighbor, prob });
          totalProb += prob;
        }

        if (totalProb === 0) break;

        // Roulette wheel selection
        let random = Math.random() * totalProb;
        let selected = probabilities[0].pos;
        for (const { pos, prob } of probabilities) {
          random -= prob;
          if (random <= 0) {
            selected = pos;
            break;
          }
        }

        ant.path.push(selected);
        ant.visited.add(positionKey(selected));
        ant.current = selected;
        nodesExplored++;
        exploredNodes.push(selected);
      }

      ants.push(ant);

      // Update best path
      if (ant.current.x === end.x && ant.current.y === end.y) {
        const pathLength = ant.path.length;
        if (pathLength < bestLength) {
          bestLength = pathLength;
          bestPath = [...ant.path];
        }
      }
    }

    // Evaporate pheromones
    for (const [key, value] of pheromones) {
      pheromones.set(key, value * evaporation);
    }

    // Deposit pheromones
    for (const ant of ants) {
      if (ant.current.x === end.x && ant.current.y === end.y) {
        const deposit = q / ant.path.length;
        for (const pos of ant.path) {
          const key = positionKey(pos);
          pheromones.set(key, (pheromones.get(key) ?? 0) + deposit);
        }
      }
    }
  }

  const endTime = performance.now();
  return {
    path: bestPath,
    exploredNodes,
    timeMs: endTime - startTime,
    nodesExplored,
    pathLength: bestPath.length,
    memoryUsed: memoryUsed + pheromones.size,
    algorithm: 'aco',
  };
}

