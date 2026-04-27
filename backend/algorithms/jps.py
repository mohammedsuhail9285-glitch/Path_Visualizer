import time
import heapq
from typing import List, Dict, Optional, Tuple
from models.schemas import Cell, Position, PathfindingResponse


def octile_distance(a: Position, b: Position) -> float:
    dx = abs(a.x - b.x)
    dy = abs(a.y - b.y)
    return max(dx, dy) + (2**0.5 - 1) * min(dx, dy)


def jump_point_search(grid: List[List[Cell]], start: Position, end: Position) -> PathfindingResponse:
    start_time = time.time() * 1000
    nodes_explored = 0
    memory_used = 0

    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    closed_set = set()
    parent: Dict[str, Optional[str]] = {}
    g_score: Dict[str, float] = {}
    explored_nodes = []

    start_key = f"{start.x},{start.y}"
    g_score[start_key] = 0
    parent[start_key] = None
    memory_used += 3

    heap = [(octile_distance(start, end), start)]

    while heap:
        _, current = heapq.heappop(heap)
        current_key = f"{current.x},{current.y}"

        if current_key in closed_set:
            continue
        closed_set.add(current_key)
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
                len(heap) + len(closed_set) + len(g_score) + len(parent),
                algorithm="jps",
            )

        successors = identify_successors(
            grid, current, end, parent, rows, cols)
        for jp, dist in successors:
            jp_key = f"{jp.x},{jp.y}"
            if jp_key in closed_set:
                continue

            tentative_g = g_score.get(current_key, float('inf')) + dist
            if tentative_g < g_score.get(jp_key, float('inf')):
                g_score[jp_key] = tentative_g
                parent[jp_key] = current_key
                f = tentative_g + octile_distance(jp, end)
                heapq.heappush(heap, (f, jp))
                memory_used += 2

    end_time = time.time() * 1000
    return PathfindingResponse(
        path=[],
        explored_nodes=explored_nodes,
        time_ms=end_time - start_time,
        nodes_explored=nodes_explored,
        path_length=0,
        memory_used=memory_used +
        len(heap) + len(closed_set) + len(g_score) + len(parent),
        algorithm="jps",
    )


def identify_successors(
    grid: List[List[Cell]],
    current: Position,
    end: Position,
    parent: Dict[str, Optional[str]],
    rows: int,
    cols: int,
) -> List[Tuple[Position, float]]:
    successors = []
    neighbors = prune_neighbors(grid, current, parent, rows, cols)

    for neighbor in neighbors:
        jump_point = jump(grid, current, neighbor, end, rows, cols)
        if jump_point:
            dist = octile_distance(current, jump_point)
            successors.append((jump_point, dist))

    return successors


def prune_neighbors(
    grid: List[List[Cell]],
    current: Position,
    parent: Dict[str, Optional[str]],
    rows: int,
    cols: int,
) -> List[Position]:
    current_key = f"{current.x},{current.y}"
    parent_key = parent.get(current_key)

    if not parent_key:
        neighbors = []
        for dx, dy in [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]:
            nx, ny = current.x + dx, current.y + dy
            if 0 <= nx < cols and 0 <= ny < rows and grid[ny][nx].weight != float('inf'):
                neighbors.append(Position(x=nx, y=ny))
        return neighbors

    px, py = map(int, parent_key.split(","))
    dx = 0 if current.x == px else (1 if current.x > px else -1)
    dy = 0 if current.y == py else (1 if current.y > py else -1)

    neighbors = []

    if dx != 0 and dy != 0:
        # Diagonal
        checks = [
            (current.x + dx, current.y + dy),
            (current.x, current.y + dy),
            (current.x + dx, current.y),
        ]
    elif dx != 0:
        checks = [(current.x + dx, current.y)]
    else:
        checks = [(current.x, current.y + dy)]

    for nx, ny in checks:
        if 0 <= nx < cols and 0 <= ny < rows and grid[ny][nx].weight != float('inf'):
            neighbors.append(Position(x=nx, y=ny))

    forced = get_forced_neighbors(grid, current, dx, dy, rows, cols)
    neighbors.extend(forced)

    return neighbors


def get_forced_neighbors(
    grid: List[List[Cell]],
    current: Position,
    dx: int,
    dy: int,
    rows: int,
    cols: int,
) -> List[Position]:
    forced = []

    if dx != 0 and dy != 0:
        checks = [
            (current.x - dx, current.y, current.x - dx, current.y + dy),
            (current.x, current.y - dy, current.x + dx, current.y - dy),
        ]
        for cx, cy, nx, ny in checks:
            if (0 <= cx < cols and 0 <= cy < rows and grid[cy][cx].weight == float('inf') and
                    0 <= nx < cols and 0 <= ny < rows and grid[ny][nx].weight != float('inf')):
                forced.append(Position(x=nx, y=ny))
    elif dx != 0:
        checks = [
            (current.x, current.y + 1, current.x + dx, current.y + 1),
            (current.x, current.y - 1, current.x + dx, current.y - 1),
        ]
        for cx, cy, nx, ny in checks:
            if (0 <= cx < cols and 0 <= cy < rows and grid[cy][cx].weight == float('inf') and
                    0 <= nx < cols and 0 <= ny < rows and grid[ny][nx].weight != float('inf')):
                forced.append(Position(x=nx, y=ny))
    else:
        checks = [
            (current.x + 1, current.y, current.x + 1, current.y + dy),
            (current.x - 1, current.y, current.x - 1, current.y + dy),
        ]
        for cx, cy, nx, ny in checks:
            if (0 <= cx < cols and 0 <= cy < rows and grid[cy][cx].weight == float('inf') and
                    0 <= nx < cols and 0 <= ny < rows and grid[ny][nx].weight != float('inf')):
                forced.append(Position(x=nx, y=ny))

    return forced


def jump(
    grid: List[List[Cell]],
    current: Position,
    neighbor: Position,
    end: Position,
    rows: int,
    cols: int,
) -> Optional[Position]:
    dx = 0 if neighbor.x == current.x else (
        1 if neighbor.x > current.x else -1)
    dy = 0 if neighbor.y == current.y else (
        1 if neighbor.y > current.y else -1)
    x, y = neighbor.x, neighbor.y

    while 0 <= x < cols and 0 <= y < rows and grid[y][x].weight != float('inf'):
        if x == end.x and y == end.y:
            return Position(x=x, y=y)

        if dx != 0 and dy != 0:
            if ((0 <= x - dx < cols and 0 <= y < rows and grid[y][x - dx].weight == float('inf') and
                 0 <= x - dx < cols and 0 <= y + dy < rows and grid[y + dy][x - dx].weight != float('inf')) or
                (0 <= x < cols and 0 <= y - dy < rows and grid[y - dy][x].weight == float('inf') and
                 0 <= x + dx < cols and 0 <= y - dy < rows and grid[y - dy][x + dx].weight != float('inf'))):
                return Position(x=x, y=y)

            if jump(grid, Position(x=x, y=y), Position(x=x + dx, y=y), end, rows, cols) or \
               jump(grid, Position(x=x, y=y), Position(x=x, y=y + dy), end, rows, cols):
                return Position(x=x, y=y)
        elif dx != 0:
            if ((0 <= x < cols and 0 <= y + 1 < rows and grid[y + 1][x].weight == float('inf') and
                 0 <= x + dx < cols and 0 <= y + 1 < rows and grid[y + 1][x + dx].weight != float('inf')) or
                (0 <= x < cols and 0 <= y - 1 < rows and grid[y - 1][x].weight == float('inf') and
                 0 <= x + dx < cols and 0 <= y - 1 < rows and grid[y - 1][x + dx].weight != float('inf'))):
                return Position(x=x, y=y)
        else:
            if ((0 <= x + 1 < cols and 0 <= y < rows and grid[y][x + 1].weight == float('inf') and
                 0 <= x + 1 < cols and 0 <= y + dy < rows and grid[y + dy][x + 1].weight != float('inf')) or
                (0 <= x - 1 < cols and 0 <= y < rows and grid[y][x - 1].weight == float('inf') and
                 0 <= x - 1 < cols and 0 <= y + dy < rows and grid[y + dy][x - 1].weight != float('inf'))):
                return Position(x=x, y=y)

        x += dx
        y += dy

    return None


def reconstruct_path(parent: Dict[str, Optional[str]], end: Position) -> List[Position]:
    path = []
    current = f"{end.x},{end.y}"

    while current is not None:
        x, y = map(int, current.split(","))
        path.insert(0, Position(x=x, y=y))
        current = parent.get(current)

    return path
