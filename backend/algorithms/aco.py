import time
import random
from typing import List, Dict, Set, Tuple
from models.schemas import Cell, Position, PathfindingResponse


def manhattan_distance(a: Position, b: Position) -> int:
    return abs(a.x - b.x) + abs(a.y - b.y)


def ant_colony_optimization(
    grid: List[List[Cell]],
    start: Position,
    end: Position,
    ant_count: int = 30,
    iterations: int = 50,
    alpha: float = 1.0,
    beta: float = 3.0,
    evaporation: float = 0.5,
    q: float = 100.0,
) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    explored_nodes = []
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    # Initialize pheromones
    pheromones: Dict[str, float] = {}
    for y in range(rows):
        for x in range(cols):
            if grid[y][x].weight != float('inf'):
                pheromones[f"{x},{y}"] = 1.0
    memory_used += len(pheromones)

    best_path: List[Position] = []
    best_length = float('inf')

    for _ in range(iterations):
        ants = []

        for _ in range(ant_count):
            ant_path = [start]
            visited = {f"{start.x},{start.y}"}
            current = start

            while current.x != end.x or current.y != end.y:
                neighbors = []
                for dx, dy in directions:
                    nx, ny = current.x + dx, current.y + dy
                    if 0 <= nx < cols and 0 <= ny < rows:
                        cell = grid[ny][nx]
                        if cell.weight != float('inf') and f"{nx},{ny}" not in visited:
                            neighbors.append(Position(x=nx, y=ny))

                if not neighbors:
                    break

                # Calculate probabilities
                probabilities = []
                total_prob = 0.0

                for neighbor in neighbors:
                    key = f"{neighbor.x},{neighbor.y}"
                    pheromone = (pheromones.get(key, 1.0) ** alpha)
                    heuristic = (
                        1.0 / (manhattan_distance(neighbor, end) + 1.0) ** beta)
                    prob = pheromone * heuristic
                    probabilities.append((neighbor, prob))
                    total_prob += prob

                if total_prob == 0:
                    break

                # Roulette wheel selection
                r = random.random() * total_prob
                selected = probabilities[0][0]
                for neighbor, prob in probabilities:
                    r -= prob
                    if r <= 0:
                        selected = neighbor
                        break

                ant_path.append(selected)
                visited.add(f"{selected.x},{selected.y}")
                current = selected
                nodes_explored += 1
                explored_nodes.append(selected)

            ants.append(ant_path)

            if current.x == end.x and current.y == end.y:
                path_length = len(ant_path)
                if path_length < best_length:
                    best_length = path_length
                    best_path = ant_path[:]

        # Evaporate pheromones
        for key in pheromones:
            pheromones[key] *= evaporation

        # Deposit pheromones
        for ant_path in ants:
            if len(ant_path) > 0 and ant_path[-1].x == end.x and ant_path[-1].y == end.y:
                deposit = q / len(ant_path)
                for pos in ant_path:
                    key = f"{pos.x},{pos.y}"
                    pheromones[key] = pheromones.get(key, 0) + deposit

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=best_path,
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=len(best_path),
        memory_used=memory_used + len(pheromones),
        algorithm="aco",
    )
