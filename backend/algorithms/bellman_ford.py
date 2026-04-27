import time
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse


def bellman_ford(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    distances: Dict[str, float] = {}
    parent: Dict[str, Optional[str]] = {}
    explored_nodes = []

    # Initialize
    for y in range(rows):
        for x in range(cols):
            distances[f"{x},{y}"] = float('inf')

    start_key = f"{start.x},{start.y}"
    distances[start_key] = 0
    parent[start_key] = None
    memory_used += rows * cols * 2

    # Build edge list
    edges = []
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    for y in range(rows):
        for x in range(cols):
            for dx, dy in directions:
                nx, ny = x + dx, y + dy
                if 0 <= nx < cols and 0 <= ny < rows:
                    cell = grid[ny][nx]
                    if cell.weight != float('inf'):
                        edges.append((f"{x},{y}", f"{nx},{ny}", cell.weight))

    vertex_count = rows * cols

    # Relax edges
    for _ in range(vertex_count - 1):
        updated = False
        for u, v, w in edges:
            if distances[u] != float('inf') and distances[u] + w < distances[v]:
                distances[v] = distances[u] + w
                parent[v] = u
                updated = True
        if not updated:
            break

    # Reconstruct path
    end_key = f"{end.x},{end.y}"
    if distances[end_key] != float('inf'):
        path = reconstruct_path(parent, end)

        for y in range(rows):
            for x in range(cols):
                key = f"{x},{y}"
                if distances[key] != float('inf'):
                    nodes_explored += 1
                    explored_nodes.append(Position(x=x, y=y))

        end_time = time.time() * 1000
        return PathfindingResponse(
            path=path,
            explored_nodes=explored_nodes,
            time_ms=end_time - start_time,
            nodes_explored=nodes_explored,
            path_length=len(path),
            memory_used=memory_used + len(distances) + len(parent),
            algorithm="bellman-ford",
        )

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=[],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=0,
        memory_used=memory_used + len(distances) + len(parent),
        algorithm="bellman-ford",
    )


def reconstruct_path(parent: Dict[str, Optional[str]], end: Position) -> List[Position]:
    path = []
    current = f"{end.x},{end.y}"

    while current is not None:
        x, y = map(int, current.split(","))
        path.insert(0, Position(x=x, y=y))
        current = parent.get(current)

    return path
