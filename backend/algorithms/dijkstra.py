import time
import heapq
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse
from algorithms.utils import (
    position_key, get_neighbors_4, is_walkable,
    reconstruct_path, build_response, build_empty_response,
)


def dijkstra(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    distances: Dict[str, float] = {}
    parent: Dict[str, Optional[str]] = {}
    visited = set()
    explored_nodes = []

    start_key = position_key(start)
    distances[start_key] = 0
    parent[start_key] = None
    memory_used += 2

    heap = [(0, start)]

    while heap:
        dist, current = heapq.heappop(heap)
        current_key = position_key(current)

        if current_key in visited:
            continue
        visited.add(current_key)
        nodes_explored += 1
        explored_nodes.append(current)

        if current.x == end.x and current.y == end.y:
            path = reconstruct_path(parent, end)
            return build_response(
                path, explored_nodes, start_time, nodes_explored,
                memory_used + len(distances) + len(parent) + len(visited),
                "dijkstra",
            )

        for nx, ny in get_neighbors_4(current.x, current.y, cols, rows):
            neighbor_key = f"{nx},{ny}"
            if neighbor_key in visited:
                continue

            cell = grid[ny][nx]
            if not is_walkable(cell):
                continue

            new_dist = distances.get(current_key, float('inf')) + cell.weight
            if new_dist < distances.get(neighbor_key, float('inf')):
                distances[neighbor_key] = new_dist
                parent[neighbor_key] = current_key
                heapq.heappush(heap, (new_dist, Position(x=nx, y=ny)))
                memory_used += 2

    return build_empty_response(
        explored_nodes, start_time, nodes_explored,
        memory_used + len(distances) + len(parent) + len(visited),
        "dijkstra",
    )
