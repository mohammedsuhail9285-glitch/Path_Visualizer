import time
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse
from algorithms.utils import (
    position_key, get_neighbors_4, is_walkable,
    reconstruct_path, build_response, build_empty_response,
)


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

    start_key = position_key(start)
    distances[start_key] = 0
    parent[start_key] = None
    memory_used += rows * cols * 2

    # Build edge list
    edges = []
    for y in range(rows):
        for x in range(cols):
            for nx, ny in get_neighbors_4(x, y, cols, rows):
                cell = grid[ny][nx]
                if is_walkable(cell):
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
    end_key = position_key(end)
    if distances[end_key] != float('inf'):
        path = reconstruct_path(parent, end)

        for y in range(rows):
            for x in range(cols):
                key = f"{x},{y}"
                if distances[key] != float('inf'):
                    nodes_explored += 1
                    explored_nodes.append(Position(x=x, y=y))

        return build_response(
            path, explored_nodes, start_time, nodes_explored,
            memory_used + len(distances) + len(parent), "bellman-ford",
        )

    return build_empty_response(
        explored_nodes, start_time, nodes_explored,
        memory_used + len(distances) + len(parent), "bellman-ford",
    )
