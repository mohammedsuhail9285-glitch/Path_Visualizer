import time
from collections import deque
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse
from algorithms.utils import (
    position_key, parse_position_key, get_neighbors_4, is_walkable,
    build_response, build_empty_response,
)


def bidirectional_bfs(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    if start.x == end.x and start.y == end.y:
        return build_response(
            [start], [start], start_time, 1, 1, "bidirectional-bfs",
        )

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0

    forward_visited = set()
    backward_visited = set()
    forward_parent: Dict[str, Optional[str]] = {}
    backward_parent: Dict[str, Optional[str]] = {}
    forward_queue = deque([start])
    backward_queue = deque([end])
    explored_nodes = []

    forward_visited.add(position_key(start))
    backward_visited.add(position_key(end))
    forward_parent[position_key(start)] = None
    backward_parent[position_key(end)] = None
    memory_used += 6

    meeting_point = None

    while forward_queue and backward_queue:
        # Forward search
        forward_current = forward_queue.popleft()
        nodes_explored += 1
        explored_nodes.append(forward_current)

        for nx, ny in get_neighbors_4(forward_current.x, forward_current.y, cols, rows):
            key = f"{nx},{ny}"
            if key not in forward_visited:
                cell = grid[ny][nx]
                if is_walkable(cell):
                    forward_visited.add(key)
                    forward_parent[key] = position_key(forward_current)
                    forward_queue.append(Position(x=nx, y=ny))
                    memory_used += 2

                    if key in backward_visited:
                        meeting_point = key
                        break

        if meeting_point:
            break

        # Backward search
        backward_current = backward_queue.popleft()
        nodes_explored += 1
        explored_nodes.append(backward_current)

        for nx, ny in get_neighbors_4(backward_current.x, backward_current.y, cols, rows):
            key = f"{nx},{ny}"
            if key not in backward_visited:
                cell = grid[ny][nx]
                if is_walkable(cell):
                    backward_visited.add(key)
                    backward_parent[key] = position_key(backward_current)
                    backward_queue.append(Position(x=nx, y=ny))
                    memory_used += 2

                    if key in forward_visited:
                        meeting_point = key
                        break

        if meeting_point:
            break

    total_memory = (
        memory_used +
        len(forward_visited) + len(backward_visited) +
        len(forward_parent) + len(backward_parent)
    )

    if meeting_point:
        path = reconstruct_bidirectional_path(
            forward_parent, backward_parent, meeting_point)
        return build_response(
            path, explored_nodes, start_time, nodes_explored,
            total_memory, "bidirectional-bfs",
        )

    return build_empty_response(
        explored_nodes, start_time, nodes_explored,
        total_memory, "bidirectional-bfs",
    )


def reconstruct_bidirectional_path(
    forward_parent: Dict[str, Optional[str]],
    backward_parent: Dict[str, Optional[str]],
    meeting_point: str,
) -> List[Position]:
    forward_path = []
    current = meeting_point
    while current is not None:
        forward_path.insert(0, parse_position_key(current))
        current = forward_parent.get(current)

    backward_path = []
    current = backward_parent.get(meeting_point)
    while current is not None:
        backward_path.append(parse_position_key(current))
        current = backward_parent.get(current)

    return forward_path + backward_path
