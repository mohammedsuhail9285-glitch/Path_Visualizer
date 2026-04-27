import { Position, Cell, AlgorithmResult } from '../types';
import { getNeighbors4, isWalkable, positionKey, parsePositionKey, manhattanDistance } from '../utils/grid';

interface Individual {
  path: Position[];
  fitness: number;
}

export function genetic(
  grid: Cell[][],
  start: Position,
  end: Position,
  options: {
    populationSize?: number;
    generations?: number;
    mutationRate?: number;
    crossoverRate?: number;
  } = {}
): AlgorithmResult {
  const startTime = performance.now();
  let nodesExplored = 0;
  let memoryUsed = 0;

  const {
    populationSize = 100,
    generations = 100,
    mutationRate = 0.1,
    crossoverRate = 0.8,
  } = options;

  const exploredNodes: Position[] = [];
  memoryUsed += populationSize * 2;

  // Initialize population with random paths
  let population: Individual[] = [];
  for (let i = 0; i < populationSize; i++) {
    const path = generateRandomPath(grid, start, end);
    if (path.length > 0) {
      nodesExplored += path.length;
      exploredNodes.push(...path);
      population.push({
        path,
        fitness: calculateFitness(path, end),
      });
    }
  }

  let bestIndividual = population.reduce((best, ind) =>
    ind.fitness > best.fitness ? ind : best, population[0]
  );

  for (let gen = 0; gen < generations; gen++) {
    const newPopulation: Individual[] = [];

    // Elitism - keep best
    newPopulation.push(bestIndividual);

    while (newPopulation.length < populationSize) {
      const parent1 = tournamentSelection(population);
      const parent2 = tournamentSelection(population);

      let offspring: Individual;
      if (Math.random() < crossoverRate) {
        offspring = crossover(parent1, parent2, grid);
      } else {
        offspring = { ...parent1 };
      }

      if (Math.random() < mutationRate) {
        offspring = mutate(offspring, grid, start, end);
      }

      offspring.fitness = calculateFitness(offspring.path, end);
      newPopulation.push(offspring);

      if (offspring.path.length > 0) {
        exploredNodes.push(...offspring.path);
      }
    }

    population = newPopulation;

    const currentBest = population.reduce((best, ind) =>
      ind.fitness > best.fitness ? ind : best, population[0]
    );

    if (currentBest.fitness > bestIndividual.fitness) {
      bestIndividual = currentBest;
    }
  }

  const endTime = performance.now();
  return {
    path: bestIndividual.path,
    exploredNodes,
    timeMs: endTime - startTime,
    nodesExplored,
    pathLength: bestIndividual.path.length,
    memoryUsed: memoryUsed + population.length * 2,
    algorithm: 'genetic',
  };
}

function generateRandomPath(grid: Cell[][], start: Position, end: Position): Position[] {
  const path: Position[] = [start];
  const visited = new Set<string>([positionKey(start)]);
  let current = start;
  let maxSteps = grid.length * grid[0].length;

  while ((current.x !== end.x || current.y !== end.y) && maxSteps > 0) {
    const neighbors = getNeighbors4(grid, current).filter(
      (n) => isWalkable(grid[n.y][n.x])
    );

    if (neighbors.length === 0) break;

    // Bias towards end
    const scored = neighbors.map((n) => ({
      pos: n,
      score: -manhattanDistance(n, end) + (visited.has(positionKey(n)) ? -10 : 0),
    }));
    scored.sort((a, b) => b.score - a.score);

    // Pick from top 3 with some randomness
    const topK = scored.slice(0, Math.min(3, scored.length));
    const selected = topK[Math.floor(Math.random() * topK.length)].pos;

    path.push(selected);
    visited.add(positionKey(selected));
    current = selected;
    maxSteps--;
  }

  if (current.x === end.x && current.y === end.y) {
    return path;
  }

  return [];
}

function calculateFitness(path: Position[], end: Position): number {
  if (path.length === 0) return 0;
  const last = path[path.length - 1];
  const distance = manhattanDistance(last, end);
  if (distance === 0) {
    return 1000 / path.length;
  }
  return 1 / (distance + path.length);
}

function tournamentSelection(population: Individual[]): Individual {
  const tournament = [];
  for (let i = 0; i < 3; i++) {
    tournament.push(population[Math.floor(Math.random() * population.length)]);
  }
  return tournament.reduce((best, ind) =>
    ind.fitness > best.fitness ? ind : best
  );
}

function crossover(parent1: Individual, parent2: Individual, grid: Cell[][]): Individual {
  if (parent1.path.length < 2 || parent2.path.length < 2) {
    return { ...parent1 };
  }

  const point1 = Math.floor(Math.random() * (parent1.path.length - 1)) + 1;
  const point2 = Math.floor(Math.random() * (parent2.path.length - 1)) + 1;

  const newPath = [...parent1.path.slice(0, point1), ...parent2.path.slice(point2)];

  // Validate path
  const validPath = validateAndRepairPath(grid, newPath);

  return {
    path: validPath,
    fitness: 0,
  };
}

function mutate(individual: Individual, grid: Cell[][], start: Position, end: Position): Individual {
  const path = [...individual.path];
  if (path.length < 3) return individual;

  const idx = Math.floor(Math.random() * (path.length - 2)) + 1;
  const neighbors = getNeighbors4(grid, path[idx]).filter(
    (n) => isWalkable(grid[n.y][n.x])
  );

  if (neighbors.length > 0) {
    path[idx] = neighbors[Math.floor(Math.random() * neighbors.length)];
  }

  const validPath = validateAndRepairPath(grid, path);

  return {
    path: validPath,
    fitness: 0,
  };
}

function validateAndRepairPath(grid: Cell[][], path: Position[]): Position[] {
  if (path.length === 0) return [];

  const valid: Position[] = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const prev = valid[valid.length - 1];
    const curr = path[i];

    // Check if adjacent
    const dx = Math.abs(curr.x - prev.x);
    const dy = Math.abs(curr.y - prev.y);

    if (dx + dy === 1 && isWalkable(grid[curr.y][curr.x])) {
      valid.push(curr);
    } else {
      // Try to find a valid connection
      const neighbors = getNeighbors4(grid, prev).filter(
        (n) => isWalkable(grid[n.y][n.x])
      );
      if (neighbors.length > 0) {
        valid.push(neighbors[0]);
      } else {
        break;
      }
    }
  }

  return valid;
}

