import time
from typing import List, Dict, Optional, Tuple

from models.schemas import Cell, Position, PathfindingResponse

DIRECTIONS_4 = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def position_key(pos: Position) -> str:
    return f"{pos.x},{pos.y}"


def parse_position_key(key: str) -> Position:
    x, y = map(int, key.split(","))
    return Position(x=x, y=y)


def manhattan_distance(a: Position, b: Position) -> int:
    return abs(a.x - b.x) + abs(a.y - b.y)


def is_walkable(cell: Cell) -> bool:
    return cell.weight != float('inf')


def get_neighbors_4(
    x: int, y: int, cols: int, rows: int
) -> List[Tuple[int, int]]:
    neighbors = []
    for dx, dy in DIRECTIONS_4:
        nx, ny = x + dx, y + dy
        if 0 <= nx < cols and 0 <= ny < rows:
            neighbors.append((nx, ny))
    return neighbors


def reconstruct_path(
    parent: Dict[str, Optional[str]], end: Position
) -> List[Position]:
    path = []
    current: Optional[str] = position_key(end)

    while current is not None:
        path.insert(0, parse_position_key(current))
        current = parent.get(current)

    return path


def build_response(
    path: List[Position],
    explored_nodes: List[Position],
    start_time: float,
    nodes_explored: int,
    memory_used: int,
    algorithm: str,
) -> PathfindingResponse:
    end_time = time.time() * 1000
    return PathfindingResponse(
        path=path,
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=len(path),
        memory_used=memory_used,
        algorithm=algorithm,
    )


def build_empty_response(
    explored_nodes: List[Position],
    start_time: float,
    nodes_explored: int,
    memory_used: int,
    algorithm: str,
) -> PathfindingResponse:
    end_time = time.time() * 1000
    return PathfindingResponse(
        path=[],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=0,
        memory_used=memory_used,
        algorithm=algorithm,
    )
