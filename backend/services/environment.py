import random
from typing import List, Dict
from models.schemas import Cell, CellType, WeatherType, Position


class EnvironmentEngine:
    def __init__(self):
        self.weather_effects = {
            WeatherType.CLEAR: 1.0,
            WeatherType.RAIN: 1.3,
            WeatherType.FOG: 1.5,
            WeatherType.SNOW: 2.0,
            WeatherType.STORM: 2.5,
        }

    def apply_weather(self, grid: List[List[Cell]], weather: WeatherType) -> List[List[Cell]]:
        new_grid = []
        multiplier = self.weather_effects[weather]

        for row in grid:
            new_row = []
            for cell in row:
                new_cell = cell.model_copy()
                new_cell.weather = weather
                if cell.type.value == "road":
                    new_cell.weight = min(cell.weight * multiplier, 10.0)
                new_row.append(new_cell)
            new_grid.append(new_row)

        return new_grid

    def apply_traffic(self, grid: List[List[Cell]], density: float) -> List[List[Cell]]:
        new_grid = []

        for row in grid:
            new_row = []
            for cell in row:
                new_cell = cell.model_copy()
                if cell.type.value == "road" and random.random() < density:
                    new_cell.congestion = random.random()
                    new_cell.weight = min(
                        new_cell.weight + new_cell.congestion * 3, 10.0)
                new_row.append(new_cell)
            new_grid.append(new_row)

        return new_grid

    def generate_disaster(
        self,
        grid: List[List[Cell]],
        center: Position,
        radius: int,
        disaster_type: str,
        severity: float,
    ) -> List[List[Cell]]:
        new_grid = []

        for y, row in enumerate(grid):
            new_row = []
            for x, cell in enumerate(row):
                new_cell = cell.model_copy()
                dx = x - center.x
                dy = y - center.y
                dist = (dx ** 2 + dy ** 2) ** 0.5

                if dist <= radius:
                    type_map = {
                        "fire": (CellType.DISASTER, 20.0),
                        "flood": (CellType.DISASTER, 15.0),
                        "accident": (CellType.ACCIDENT, 10.0),
                        "construction": (CellType.CONSTRUCTION, 5.0),
                        "crowd": (CellType.CROWD, 8.0),
                    }

                    if disaster_type in type_map:
                        new_type, weight = type_map[disaster_type]
                        new_cell.type = new_type
                        new_cell.weight = weight * severity

                new_row.append(new_cell)
            new_grid.append(new_row)

        return new_grid

    def simulate_step(self, grid: List[List[Cell]]) -> List[List[Cell]]:
        """Simulate one step of environment evolution"""
        new_grid = []

        for row in grid:
            new_row = []
            for cell in row:
                new_cell = cell.model_copy()

                # Randomly evolve congestion
                if cell.type.value == "road" and cell.congestion > 0:
                    change = (random.random() - 0.5) * 0.1
                    new_cell.congestion = max(
                        0, min(1, cell.congestion + change))
                    new_cell.weight = max(1, new_cell.weight + change * 3)

                new_row.append(new_cell)
            new_grid.append(new_row)

        return new_grid
