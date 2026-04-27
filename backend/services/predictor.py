import random
from typing import List
from models.schemas import Cell, TrafficPrediction, Position


class TrafficPredictor:
    def __init__(self):
        self.history = []
        self.max_history = 100

    def predict(self, grid: List[List[Cell]]) -> List[TrafficPrediction]:
        predictions = []
        rows = len(grid)
        cols = len(grid[0]) if rows > 0 else 0

        for y in range(rows):
            for x in range(cols):
                cell = grid[y][x]
                if cell.type.value != "road":
                    continue

                # Simple predictive model based on congestion diffusion
                predicted_congestion = self._predict_cell(
                    grid, x, y, rows, cols)

                if predicted_congestion > 0.3:
                    predictions.append(TrafficPrediction(
                        cell=Position(x=x, y=y),
                        predicted_congestion=predicted_congestion,
                        confidence=0.5 + random.random() * 0.4,
                        time_horizon=random.randint(10, 60),
                    ))

        # Sort by predicted congestion
        predictions.sort(key=lambda p: p.predicted_congestion, reverse=True)
        return predictions[:50]

    def _predict_cell(self, grid: List[List[Cell]], x: int, y: int, rows: int, cols: int) -> float:
        current = grid[y][x].congestion
        neighbor_sum = 0
        neighbor_count = 0

        directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]
        for dx, dy in directions:
            nx, ny = x + dx, y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                neighbor = grid[ny][nx]
                if neighbor.type.value == "road":
                    neighbor_sum += neighbor.congestion
                    neighbor_count += 1

        if neighbor_count > 0:
            avg_neighbor = neighbor_sum / neighbor_count
            predicted = current * 0.6 + avg_neighbor * 0.4
            predicted *= (0.9 + random.random() * 0.3)
        else:
            predicted = current

        return min(1.0, max(0.0, predicted))

    def update_history(self, grid_state: dict):
        self.history.append(grid_state)
        if len(self.history) > self.max_history:
            self.history.pop(0)
