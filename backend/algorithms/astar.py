import time
import heapq
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse
from algorithms.utils import (
    position_key, get_neighbors_4, is_walkable, manhattan_distance,
    reconstruct_path, build_response, build_empty_response,
)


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

    start_key = position_key(start)
    g_score[start_key] = 0
    f_score[start_key] = manhattan_distance(start, end)
    parent[start_key] = None
    open_set.add(start_key)
    memory_used += 4

    heap = [(f_score[start_key], start)]

    while heap:
        _, current = heapq.heappop(heap)
        current_key = position_key(current)

        if current_key in closed_set:
            continue
        closed_set.add(current_key)
        open_set.discard(current_key)
        nodes_explored += 1
        explored_nodes.append(current)

        if current.x == end.x and current.y == end.y:
            path = reconstruct_path(parent, end)
            return build_response(
                path, explored_nodes, start_time, nodes_explored,
                memory_used +
                len(open_set) + len(closed_set) +
                len(g_score) + len(f_score) + len(parent),
                "astar",
            )

        for nx, ny in get_neighbors_4(current.x, current.y, cols, rows):
            neighbor_key = f"{nx},{ny}"
            if neighbor_key in closed_set:
                continue

            cell = grid[ny][nx]
            if not is_walkable(cell):
                continue

            tentative_g = g_score.get(current_key, float('inf')) + cell.weight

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

    return build_empty_response(
        explored_nodes, start_time, nodes_explored,
        memory_used +
        len(open_set) + len(closed_set) +
        len(g_score) + len(f_score) + len(parent),
        "astar",
    )
