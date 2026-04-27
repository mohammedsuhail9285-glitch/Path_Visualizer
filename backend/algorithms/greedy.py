import time
import heapq
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse


def manhattan_distance(a: Position, b: Position) -> int:
    return abs(a.x - b.x) + abs(a.y - b.y)


def greedy_best_first(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    visited = set()
    parent: Dict[str, Optional[str]] = {}
    explored_nodes = []

    start_key = f"{start.x},{start.y}"
    visited.add(start_key)
    parent[start_key] = None
    memory_used += 2

    heap = [(manhattan_distance(start, end), start)]
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while heap:
        _, current = heapq.heappop(heap)
        current_key = f"{current.x},{current.y}"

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
                algorithm="greedy",
            )

        for dx, dy in directions:
            nx, ny = current.x + dx, current.y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                neighbor_key = f"{nx},{ny}"
                if neighbor_key in visited:
                    continue

                cell = grid[ny][nx]
                if cell.weight == float('inf'):
                    continue

                visited.add(neighbor_key)
                parent[neighbor_key] = current_key
                heapq.heappush(heap, (manhattan_distance(
                    Position(x=nx, y=ny), end), Position(x=nx, y=ny)))
                memory_used += 2

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=[],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=0,
        memory_used=memory_used + len(visited) + len(parent),
        algorithm="greedy",
    )


def reconstruct_path(parent: Dict[str, Optional[str]], end: Position) -> List[Position]:
    path = []
    current = f"{end.x},{end.y}"

    while current is not None:
        x, y = map(int, current.split(","))
        path.insert(0, Position(x=x, y=y))
        current = parent.get(current)

    return path
