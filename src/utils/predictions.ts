import { Cell, TrafficPrediction, Position } from '../types';

export function generateTrafficPredictions(grid: Cell[][]): TrafficPrediction[] {
  const predictions: TrafficPrediction[] = [];
  const rows = grid.length;
  const cols = grid[0].length;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = grid[y][x];
      if (cell.type !== 'road') continue;

      // Predict based on current congestion and surrounding cells
      let predictedCongestion = cell.congestion;
      let neighborCongestionSum = 0;
      let neighborCount = 0;

      const directions = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
      ];

      for (const [dx, dy] of directions) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
          const neighbor = grid[ny][nx];
          if (neighbor.type === 'road') {
            neighborCongestionSum += neighbor.congestion;
            neighborCount++;
          }
        }
      }

      // Average with neighbors and add some randomness for prediction
      if (neighborCount > 0) {
        const avgNeighbor = neighborCongestionSum / neighborCount;
        predictedCongestion = (predictedCongestion * 0.6 + avgNeighbor * 0.4) * (0.9 + Math.random() * 0.3);
      }

      predictedCongestion = Math.min(1, Math.max(0, predictedCongestion));

      if (predictedCongestion > 0.3) {
        predictions.push({
          cell: { x, y },
          predictedCongestion,
          confidence: 0.5 + Math.random() * 0.4,
          timeHorizon: Math.floor(Math.random() * 60) + 10,
        });
      }
    }
  }

  // Sort by predicted congestion
  predictions.sort((a, b) => b.predictedCongestion - a.predictedCongestion);
  return predictions.slice(0, 50);
}

