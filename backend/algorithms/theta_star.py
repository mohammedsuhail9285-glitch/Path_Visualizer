import time
import heapq
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse
from algorithms.utils import (
    position_key, parse_position_key, is_walkable,
    reconstruct_path, build_response, build_empty_response,
)


def euclidean_distance(a: Position, b: Position) -> float:
    return ((a.x - b.x) ** 2 + (a.y - b.y) ** 2) ** 0.5


def theta_star(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    open_list = [(0, start)]
    closed_set = set()
    g_score: Dict[str, float] = {}
    parent: Dict[str, Optional[str]] = {}
    explored_nodes = []

    start_key = position_key(start)
    g_score[start_key] = 0
    parent[start_key] = None
    memory_used += 3

    directions = [(-1, -1), (-1, 0), (-1, 1), (0, -1),
                  (0, 1), (1, -1), (1, 0), (1, 1)]

    while open_list:
        _, current = heapq.heappop(open_list)
        current_key = position_key(current)

        if current_key in closed_set:
            continue
        closed_set.add(current_key)
        nodes_explored += 1
        explored_nodes.append(current)

        if current.x == end.x and current.y == end.y:
            path = reconstruct_path(parent, end)
            return build_response(
                path, explored_nodes, start_time, nodes_explored,
                memory_used + len(open_list) + len(closed_set) + len(g_score) + len(parent),
                "theta-star",
            )

        for dx, dy in directions:
            nx, ny = current.x + dx, current.y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                neighbor_key = f"{nx},{ny}"
                if neighbor_key in closed_set:
                    continue

                cell = grid[ny][nx]
                if not is_walkable(cell):
                    continue

                parent_key = parent.get(current_key)
                if parent_key and has_line_of_sight(grid, parse_position_key(parent_key), Position(x=nx, y=ny), rows, cols):
                    parent_pos = parse_position_key(parent_key)
                    parent_g = g_score.get(parent_key, float('inf'))
                    new_g = parent_g + euclidean_distance(parent_pos, Position(x=nx, y=ny))
                    if new_g < g_score.get(neighbor_key, float('inf')):
                        parent[neighbor_key] = parent_key
                        g_score[neighbor_key] = new_g
                else:
                    current_g = g_score.get(current_key, float('inf'))
                    new_g = current_g + \
                        euclidean_distance(current, Position(
                            x=nx, y=ny)) * cell.weight
                    if new_g < g_score.get(neighbor_key, float('inf')):
                        parent[neighbor_key] = current_key
                        g_score[neighbor_key] = new_g

                if new_g < g_score.get(neighbor_key, float('inf')):
                    g_score[neighbor_key] = new_g
                    f = new_g + euclidean_distance(Position(x=nx, y=ny), end)
                    heapq.heappush(open_list, (f, Position(x=nx, y=ny)))
                    memory_used += 2

    return build_empty_response(
        explored_nodes, start_time, nodes_explored,
        memory_used + len(open_list) + len(closed_set) + len(g_score) + len(parent),
        "theta-star",
    )


def has_line_of_sight(grid: List[List[Cell]], from_pos: Position, to_pos: Position, rows: int, cols: int) -> bool:
    x0, y0 = from_pos.x, from_pos.y
    x1, y1 = to_pos.x, to_pos.y

    dx = abs(x1 - x0)
    dy = abs(y1 - y0)
    sx = 1 if x0 < x1 else -1
    sy = 1 if y0 < y1 else -1
    err = dx - dy

    while True:
        if not (0 <= x0 < cols and 0 <= y0 < rows) or not is_walkable(grid[y0][x0]):
            return False
        if x0 == x1 and y0 == y1:
            return True

        e2 = 2 * err
        if e2 > -dy:
            err -= dy
            x0 += sx
        if e2 < dx:
            err += dx
            y0 += sy
