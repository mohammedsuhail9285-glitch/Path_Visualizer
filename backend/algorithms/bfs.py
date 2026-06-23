import time
from collections import deque
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse
from algorithms.utils import (
    position_key, get_neighbors_4, is_walkable,
    reconstruct_path, build_response, build_empty_response,
)


def bfs(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    visited = set()
    queue = deque([start])
    parent: Dict[str, Optional[str]] = {}
    explored_nodes = []

    start_key = position_key(start)
    visited.add(start_key)
    parent[start_key] = None
    memory_used += 3

    while queue:
        current = queue.popleft()
        nodes_explored += 1
        explored_nodes.append(current)

        if current.x == end.x and current.y == end.y:
            path = reconstruct_path(parent, end)
            return build_response(
                path, explored_nodes, start_time, nodes_explored,
                memory_used + len(visited) + len(parent), "bfs",
            )

        for nx, ny in get_neighbors_4(current.x, current.y, cols, rows):
            key = f"{nx},{ny}"
            if key not in visited:
                cell = grid[ny][nx]
                if is_walkable(cell):
                    visited.add(key)
                    parent[key] = position_key(current)
                    queue.append(Position(x=nx, y=ny))
                    memory_used += 2

    return build_empty_response(
        explored_nodes, start_time, nodes_explored,
        memory_used + len(visited) + len(parent), "bfs",
    )
