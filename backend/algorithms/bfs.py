import time
from collections import deque
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse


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

    visited.add(f"{start.x},{start.y}")
    parent[f"{start.x},{start.y}"] = None
    memory_used += 3

    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while queue:
        current = queue.popleft()
        nodes_explored += 1
        explored_nodes.append(current)

        if current.x == end.x and current.y == end.y:
            path = reconstruct_path(parent, end)
            end_time = time.time() * 1000
            return PathfindingResponse(
                path=path,
                explored_nodes=explored_nodes,
                time_ms=end_time - start_time,
                nodes_explored=nodes_explored,
                path_length=len(path),
                memory_used=memory_used + len(visited) + len(parent),
                algorithm="bfs",
            )

        for dx, dy in directions:
            nx, ny = current.x + dx, current.y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                key = f"{nx},{ny}"
                if key not in visited:
                    cell = grid[ny][nx]
                    if cell.weight != float('inf'):
                        visited.add(key)
                        parent[key] = f"{current.x},{current.y}"
                        queue.append(Position(x=nx, y=ny))
                        memory_used += 2

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=[],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=0,
        memory_used=memory_used + len(visited) + len(parent),
        algorithm="bfs",
    )


def reconstruct_path(parent: Dict[str, Optional[str]], end: Position) -> List[Position]:
    path = []
    current = f"{end.x},{end.y}"

    while current is not None:
        x, y = map(int, current.split(","))
        path.insert(0, Position(x=x, y=y))
        current = parent.get(current)

    return path
