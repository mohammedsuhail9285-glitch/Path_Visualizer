import time
import random
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse


def manhattan_distance(a: Position, b: Position) -> int:
    return abs(a.x - b.x) + abs(a.y - b.y)


def genetic_algorithm(
    grid: List[List[Cell]],
    start: Position,
    end: Position,
    population_size: int = 100,
    generations: int = 100,
    mutation_rate: float = 0.1,
    crossover_rate: float = 0.8,
) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    explored_nodes = []
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    memory_used += population_size * 2

    def generate_random_path() -> List[Position]:
        path = [start]
        visited = {f"{start.x},{start.y}"}
        current = start
        max_steps = rows * cols

        while (current.x != end.x or current.y != end.y) and max_steps > 0:
            neighbors = []
            for dx, dy in directions:
                nx, ny = current.x + dx, current.y + dy
                if 0 <= nx < cols and 0 <= ny < rows:
                    if grid[ny][nx].weight != float('inf'):
                        neighbors.append(Position(x=nx, y=ny))

            if not neighbors:
                break

            # Bias towards end
            scored = []
            for n in neighbors:
                score = -manhattan_distance(n, end)
                if f"{n.x},{n.y}" in visited:
                    score -= 10
                scored.append((n, score))
            scored.sort(key=lambda x: x[1], reverse=True)

            top_k = scored[:min(3, len(scored))]
            selected = random.choice(top_k)[0]

            path.append(selected)
            visited.add(f"{selected.x},{selected.y}")
            current = selected
            max_steps -= 1

        if current.x == end.x and current.y == end.y:
            return path
        return []

    def calculate_fitness(path: List[Position]) -> float:
        if not path:
            return 0.0
        last = path[-1]
        distance = manhattan_distance(last, end)
        if distance == 0:
            return 1000.0 / len(path)
        return 1.0 / (distance + len(path))

    def tournament_selection(population: List[Tuple[List[Position], float]]) -> List[Position]:
        tournament = random.sample(population, min(3, len(population)))
        return max(tournament, key=lambda x: x[1])[0]

    def crossover(p1: List[Position], p2: List[Position]) -> List[Position]:
        if len(p1) < 2 or len(p2) < 2:
            return p1[:]

        point1 = random.randint(1, len(p1) - 1)
        point2 = random.randint(1, len(p2) - 1)
        new_path = p1[:point1] + p2[point2:]
        return validate_and_repair(new_path)

    def mutate(path: List[Position]) -> List[Position]:
        if len(path) < 3:
            return path

        idx = random.randint(1, len(path) - 2)
        neighbors = []
        for dx, dy in directions:
            nx, ny = path[idx].x + dx, path[idx].y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                if grid[ny][nx].weight != float('inf'):
                    neighbors.append(Position(x=nx, y=ny))

        if neighbors:
            path[idx] = random.choice(neighbors)

        return validate_and_repair(path)

    def validate_and_repair(path: List[Position]) -> List[Position]:
        if not path:
            return []

        valid = [path[0]]
        for i in range(1, len(path)):
            prev = valid[-1]
            curr = path[i]
            dx = abs(curr.x - prev.x)
            dy = abs(curr.y - prev.y)

            if dx + dy == 1 and grid[curr.y][curr.x].weight != float('inf'):
                valid.append(curr)
            else:
                neighbors = []
                for ndx, ndy in directions:
                    nx, ny = prev.x + ndx, prev.y + ndy
                    if 0 <= nx < cols and 0 <= ny < rows:
                        if grid[ny][nx].weight != float('inf'):
                            neighbors.append(Position(x=nx, y=ny))
                if neighbors:
                    valid.append(random.choice(neighbors))
                else:
                    break

        return valid

    # Initialize population
    population = []
    for _ in range(population_size):
        path = generate_random_path()
        if path:
            nodes_explored += len(path)
            explored_nodes.extend(path)
            population.append((path, calculate_fitness(path)))

    if not population:
        end_time = time.time() * 1000
        return PathfindingResponse(
            path=[],
            explored_nodes=explored_nodes,
            time_ms=end_time - start_time,
            nodes_explored=nodes_explored,
            path_length=0,
            memory_used=memory_used,
            algorithm="genetic",
        )

    best_individual = max(population, key=lambda x: x[1])

    for _ in range(generations):
        new_population = [best_individual]

        while len(new_population) < population_size:
            parent1 = tournament_selection(population)
            parent2 = tournament_selection(population)

            if random.random() < crossover_rate:
                offspring = crossover(parent1, parent2)
            else:
                offspring = parent1[:]

            if random.random() < mutation_rate:
                offspring = mutate(offspring)

            fitness = calculate_fitness(offspring)
            new_population.append((offspring, fitness))

            if offspring:
                explored_nodes.extend(offspring)

        population = new_population
        current_best = max(population, key=lambda x: x[1])
        if current_best[1] > best_individual[1]:
            best_individual = current_best

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=best_individual[0],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=len(best_individual[0]),
        memory_used=memory_used + len(population) * 2,
        algorithm="genetic",
    )
