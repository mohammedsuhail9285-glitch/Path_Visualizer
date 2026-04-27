import { Position, Cell, CellType, WeatherType, GridConfig } from '../types';

export const DEFAULT_GRID_CONFIG: GridConfig = {
  rows: 30,
  cols: 40,
  cellSize: 24,
};

export function createGrid(rows: number, cols: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let y = 0; y < rows; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < cols; x++) {
      row.push(createCell(x, y));
    }
    grid.push(row);
  }
  return grid;
}

export function createCell(x: number, y: number): Cell {
  return {
    x,
    y,
    type: 'road',
    weight: 1,
    isVisited: false,
    isPath: false,
    isExplored: false,
    congestion: 0,
    weather: 'clear',
    elevation: 0,
  };
}

export function cloneGrid(grid: Cell[][]): Cell[][] {
  return grid.map((row) =>
    row.map((cell) => ({ ...cell }))
  );
}

export function getNeighbors(
  grid: Cell[][],
  pos: Position,
  allowDiagonal = false
): Position[] {
  const neighbors: Position[] = [];
  const directions = allowDiagonal
    ? [
        [-1, -1], [0, -1], [1, -1],
        [-1, 0],           [1, 0],
        [-1, 1],  [0, 1],  [1, 1],
      ]
    : [
        [0, -1],
        [-1, 0], [1, 0],
        [0, 1],
      ];

  for (const [dx, dy] of directions) {
    const nx = pos.x + dx;
    const ny = pos.y + dy;
    if (isValidPosition(grid, nx, ny)) {
      neighbors.push({ x: nx, y: ny });
    }
  }

  return neighbors;
}

export function getNeighbors4(grid: Cell[][], pos: Position): Position[] {
  return getNeighbors(grid, pos, false);
}

export function getNeighbors8(grid: Cell[][], pos: Position): Position[] {
  return getNeighbors(grid, pos, true);
}

export function isValidPosition(grid: Cell[][], x: number, y: number): boolean {
  return y >= 0 && y < grid.length && x >= 0 && x < grid[0].length;
}

export function getCell(grid: Cell[][], pos: Position): Cell | null {
  if (!isValidPosition(grid, pos.x, pos.y)) return null;
  return grid[pos.y][pos.x];
}

export function setCellType(
  grid: Cell[][],
  pos: Position,
  type: CellType
): Cell[][] {
  const newGrid = cloneGrid(grid);
  const cell = getCell(newGrid, pos);
  if (cell) {
    cell.type = type;
    cell.weight = getDefaultWeight(type);
  }
  return newGrid;
}

export function getDefaultWeight(type: CellType): number {
  const weights: Record<CellType, number> = {
    road: 1,
    building: Infinity,
    obstacle: Infinity,
    'traffic-light': 2,
    flyover: 0.8,
    tunnel: 1.2,
    water: Infinity,
    park: 1.5,
    accident: 10,
    construction: 5,
    start: 1,
    end: 1,
    disaster: 20,
    crowd: 8,
  };
  return weights[type] ?? 1;
}

export function isWalkable(cell: Cell): boolean {
  return cell.weight !== Infinity && cell.type !== 'building' && cell.type !== 'water';
}

export function manhattanDistance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function euclideanDistance(a: Position, b: Position): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

export function chebyshevDistance(a: Position, b: Position): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

export function octileDistance(a: Position, b: Position): number {
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return Math.max(dx, dy) + (Math.sqrt(2) - 1) * Math.min(dx, dy);
}

export function positionsEqual(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

export function positionKey(pos: Position): string {
  return `${pos.x},${pos.y}`;
}

export function parsePositionKey(key: string): Position {
  const [x, y] = key.split(',').map(Number);
  return { x, y };
}

export function clearVisualization(grid: Cell[][]): Cell[][] {
  return grid.map((row) =>
    row.map((cell) => ({
      ...cell,
      isVisited: false,
      isPath: false,
      isExplored: false,
    }))
  );
}

export function applyWeatherToGrid(
  grid: Cell[][],
  weather: WeatherType
): Cell[][] {
  const newGrid = cloneGrid(grid);
  const weatherMultipliers: Record<WeatherType, number> = {
    clear: 1,
    rain: 1.3,
    fog: 1.5,
    snow: 2,
    storm: 2.5,
  };

  for (const row of newGrid) {
    for (const cell of row) {
      cell.weather = weather;
      if (cell.type === 'road') {
        cell.weight = getDefaultWeight(cell.type) * weatherMultipliers[weather];
      }
    }
  }
  return newGrid;
}

export function generateRandomCity(grid: Cell[][], density: number = 0.3): Cell[][] {
  const newGrid = createGrid(grid.length, grid[0].length);
  const rows = newGrid.length;
  const cols = newGrid[0].length;

  // Create roads in a grid pattern
  const roadSpacing = Math.max(3, Math.floor(8 - density * 5));
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (y % roadSpacing === 0 || x % roadSpacing === 0) {
        newGrid[y][x].type = 'road';
      } else if (Math.random() < 0.05) {
        newGrid[y][x].type = 'park';
      } else if (Math.random() < 0.03) {
        newGrid[y][x].type = 'water';
      } else {
        newGrid[y][x].type = 'building';
      }
    }
  }

  // Add some random road connections
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (newGrid[y][x].type === 'building' && Math.random() < 0.1) {
        newGrid[y][x].type = 'road';
      }
    }
  }

  // Place traffic lights at intersections
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (y % roadSpacing === 0 && x % roadSpacing === 0) {
        newGrid[y][x].type = 'traffic-light';
      }
    }
  }

  return newGrid;
}

export function applyCongestion(grid: Cell[][], density: number): Cell[][] {
  const newGrid = cloneGrid(grid);
  for (const row of newGrid) {
    for (const cell of row) {
      if (cell.type === 'road' && Math.random() < density) {
        cell.congestion = Math.random();
        cell.weight += cell.congestion * 3;
      }
    }
  }
  return newGrid;
}

export function findRandomRoad(grid: Cell[][]): Position | null {
  const roads: Position[] = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[0].length; x++) {
      if (grid[y][x].type === 'road') {
        roads.push({ x, y });
      }
    }
  }
  if (roads.length === 0) return null;
  return roads[Math.floor(Math.random() * roads.length)];
}

