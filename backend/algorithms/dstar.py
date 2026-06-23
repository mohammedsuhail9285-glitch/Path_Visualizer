import time
from typing import List, Dict, Optional, Tuple
from models.schemas import Cell, Position, PathfindingResponse
from algorithms.utils import (
    position_key, parse_position_key, get_neighbors_4, is_walkable,
    manhattan_distance, build_response, build_empty_response,
)


def dstar_lite(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    open_set: Dict[str, Tuple[float, float]] = {}
    g_score: Dict[str, float] = {}
    rhs_score: Dict[str, float] = {}
    parent: Dict[str, Optional[str]] = {}
    explored_nodes = []

    end_key = position_key(end)
    g_score[end_key] = float('inf')
    rhs_score[end_key] = 0
    parent[end_key] = None

    initial_key = calculate_key(end, 0, float('inf'), start)
    open_set[end_key] = initial_key
    memory_used += 5

    while open_set:
        items = sorted(open_set.items(), key=lambda x: (x[1][0], x[1][1]))
        current_key, _ = items[0]
        current_pos = parse_position_key(current_key)

        nodes_explored += 1
        explored_nodes.append(current_pos)

        current_g = g_score.get(current_key, float('inf'))
        current_rhs = rhs_score.get(current_key, float('inf'))

        if current_g > current_rhs:
            g_score[current_key] = current_rhs
            del open_set[current_key]

            for nx, ny in get_neighbors_4(current_pos.x, current_pos.y, cols, rows):
                neighbor_key = f"{nx},{ny}"
                cell = grid[ny][nx]
                if not is_walkable(cell):
                    continue

                if neighbor_key != end_key:
                    old_rhs = rhs_score.get(neighbor_key, float('inf'))
                    new_rhs = current_rhs + cell.weight
                    if new_rhs < old_rhs:
                        rhs_score[neighbor_key] = new_rhs
                        parent[neighbor_key] = current_key
                        update_vertex(Position(x=nx, y=ny),
                                      g_score, rhs_score, open_set, start)
                        memory_used += 2
        else:
            g_score[current_key] = float('inf')
            update_vertex(current_pos, g_score, rhs_score, open_set, start)

            for nx, ny in get_neighbors_4(current_pos.x, current_pos.y, cols, rows):
                neighbor_key = f"{nx},{ny}"
                cell = grid[ny][nx]
                if not is_walkable(cell):
                    continue

                if parent.get(neighbor_key) == current_key:
                    if neighbor_key != end_key:
                        min_rhs = float('inf')
                        best_parent = None

                        for nnx, nny in get_neighbors_4(nx, ny, cols, rows):
                            nn_key = f"{nnx},{nny}"
                            nn_cell = grid[nny][nnx]
                            if not is_walkable(nn_cell):
                                continue

                            nn_g = g_score.get(nn_key, float('inf'))
                            candidate = nn_g + nn_cell.weight
                            if candidate < min_rhs:
                                min_rhs = candidate
                                best_parent = nn_key

                        rhs_score[neighbor_key] = min_rhs
                        parent[neighbor_key] = best_parent
                    update_vertex(Position(x=nx, y=ny),
                                  g_score, rhs_score, open_set, start)

        start_key = position_key(start)
        start_g = g_score.get(start_key, float('inf'))
        start_rhs = rhs_score.get(start_key, float('inf'))

        if start_g == start_rhs and start_g != float('inf'):
            break

    start_key = position_key(start)
    total_memory = memory_used + len(g_score) + len(rhs_score) + len(open_set) + len(parent)

    if g_score.get(start_key, float('inf')) != float('inf'):
        path = reconstruct_path_forward(parent, start)
        return build_response(
            path, explored_nodes, start_time, nodes_explored,
            total_memory, "dstar",
        )

    return build_empty_response(
        explored_nodes, start_time, nodes_explored,
        total_memory, "dstar",
    )


def calculate_key(pos: Position, rhs: float, g: float, start: Position) -> Tuple[float, float]:
    k1 = min(rhs, g) + manhattan_distance(pos, start)
    k2 = min(rhs, g)
    return (k1, k2)


def update_vertex(
    pos: Position,
    g_score: Dict[str, float],
    rhs_score: Dict[str, float],
    open_set: Dict[str, Tuple[float, float]],
    start: Position,
):
    key = position_key(pos)
    g = g_score.get(key, float('inf'))
    rhs = rhs_score.get(key, float('inf'))

    if g != rhs:
        open_set[key] = calculate_key(pos, rhs, g, start)
    elif key in open_set:
        del open_set[key]


def reconstruct_path_forward(parent: Dict[str, Optional[str]], start: Position) -> List[Position]:
    path = []
    current: Optional[str] = position_key(start)

    while current is not None:
        path.append(parse_position_key(current))
        current = parent.get(current)

    return path
