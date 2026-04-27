import time
import heapq
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse


def manhattan_distance(a: Position, b: Position) -> int:
    return abs(a.x - b.x) + abs(a.y - b.y)


def astar(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    open_set = set()
    closed_set = set()
    g_score: Dict[str, float] = {}
    f_score: Dict[str, float] = {}
    parent: Dict[str, Optional[str]] = {}
    explored_nodes = []

    start_key = f"{start.x},{start.y}"
    g_score[start_key] = 0
    f_score[start_key] = manhattan_distance(start, end)
    parent[start_key] = None
    open_set.add(start_key)
    memory_used += 4

    heap = [(f_score[start_key], start)]
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while heap:
        _, current = heapq.heappop(heap)
        current_key = f"{current.x},{current.y}"

        if current_key in closed_set:
            continue
        closed_set.add(current_key)
        open_set.discard(current_key)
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
                memory_used=memory_used +
                len(open_set) + len(closed_set) +
                len(g_score) + len(f_score) + len(parent),
                algorithm="astar",
            )

        for dx, dy in directions:
            nx, ny = current.x + dx, current.y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                neighbor_key = f"{nx},{ny}"
                if neighbor_key in closed_set:
                    continue

                cell = grid[ny][nx]
                if cell.weight == float('inf'):
                    continue

                tentative_g = g_score.get(
                    current_key, float('inf')) + cell.weight

                if tentative_g < g_score.get(neighbor_key, float('inf')):
                    parent[neighbor_key] = current_key
                    g_score[neighbor_key] = tentative_g
                    h = manhattan_distance(Position(x=nx, y=ny), end)
                    f_score[neighbor_key] = tentative_g + h

                    if neighbor_key not in open_set:
                        open_set.add(neighbor_key)
                        heapq.heappush(
                            heap, (tentative_g + h, Position(x=nx, y=ny)))
                        memory_used += 3

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=[],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=0,
        memory_used=memory_used +
        len(open_set) + len(closed_set) +
        len(g_score) + len(f_score) + len(parent),
        algorithm="astar",
    )


def reconstruct_path(parent: Dict[str, Optional[str]], end: Position) -> List[Position]:
    path = []
    current = f"{end.x},{end.y}"

    while current is not None:
        x, y = map(int, current.split(","))
        path.insert(0, Position(x=x, y=y))
        current = parent.get(current)

    return path
