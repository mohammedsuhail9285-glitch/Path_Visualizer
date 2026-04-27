import time
from collections import deque
from typing import List, Dict, Optional
from models.schemas import Cell, Position, PathfindingResponse


def bidirectional_bfs(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    if start.x == end.x and start.y == end.y:
        return PathfindingResponse(
            path=[start],
            explored_nodes=[start],
            time_ms=0,
            nodes_explored=1,
            path_length=1,
            memory_used=1,
            algorithm="bidirectional-bfs",
        )

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    forward_visited = set()
    backward_visited = set()
    forward_parent: Dict[str, Optional[str]] = {}
    backward_parent: Dict[str, Optional[str]] = {}
    forward_queue = deque([start])
    backward_queue = deque([end])
    explored_nodes = []

    forward_visited.add(f"{start.x},{start.y}")
    backward_visited.add(f"{end.x},{end.y}")
    forward_parent[f"{start.x},{start.y}"] = None
    backward_parent[f"{end.x},{end.y}"] = None
    memory_used += 6

    meeting_point = None

    while forward_queue and backward_queue:
        # Forward search
        forward_current = forward_queue.popleft()
        nodes_explored += 1
        explored_nodes.append(forward_current)

        for dx, dy in directions:
            nx, ny = forward_current.x + dx, forward_current.y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                key = f"{nx},{ny}"
                if key not in forward_visited:
                    cell = grid[ny][nx]
                    if cell.weight != float('inf'):
                        forward_visited.add(key)
                        forward_parent[key] = f"{forward_current.x},{forward_current.y}"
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

        for dx, dy in directions:
            nx, ny = backward_current.x + dx, backward_current.y + dy
            if 0 <= nx < cols and 0 <= ny < rows:
                key = f"{nx},{ny}"
                if key not in backward_visited:
                    cell = grid[ny][nx]
                    if cell.weight != float('inf'):
                        backward_visited.add(key)
                        backward_parent[key] = f"{backward_current.x},{backward_current.y}"
                        backward_queue.append(Position(x=nx, y=ny))
                        memory_used += 2

                        if key in forward_visited:
                            meeting_point = key
                            break

        if meeting_point:
            break

    if meeting_point:
        path = reconstruct_bidirectional_path(
            forward_parent, backward_parent, meeting_point)
        end_time = time.time() * 1000
        return PathfindingResponse(
            path=path,
            explored_nodes=explored_nodes,
            time_ms=end_time - start_time,
            nodes_explored=nodes_explored,
            path_length=len(path),
            memory_used=memory_used +
            len(forward_visited) + len(backward_visited) +
            len(forward_parent) + len(backward_parent),
            algorithm="bidirectional-bfs",
        )

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=[],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=0,
        memory_used=memory_used +
        len(forward_visited) + len(backward_visited) +
        len(forward_parent) + len(backward_parent),
        algorithm="bidirectional-bfs",
    )


def reconstruct_bidirectional_path(
    forward_parent: Dict[str, Optional[str]],
    backward_parent: Dict[str, Optional[str]],
    meeting_point: str,
) -> List[Position]:
    forward_path = []
    current = meeting_point
    while current is not None:
        x, y = map(int, current.split(","))
        forward_path.insert(0, Position(x=x, y=y))
        current = forward_parent.get(current)

    backward_path = []
    current = backward_parent.get(meeting_point)
    while current is not None:
        x, y = map(int, current.split(","))
        backward_path.append(Position(x=x, y=y))
        current = backward_parent.get(current)

    return forward_path + backward_path
