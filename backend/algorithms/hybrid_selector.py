from typing import List
from models.schemas import Cell, Position, AlgorithmName, HybridResponse


def select_hybrid_algorithm(
    grid: List[List[Cell]],
    start: Position,
    end: Position,
    traffic_density: float = 0.2,
    has_dynamic_obstacles: bool = False,
    is_emergency: bool = False,
) -> HybridResponse:
    rows = len(grid)
    cols = len(grid[0]) if rows > 0 else 0
    total_cells = rows * cols
    distance = abs(start.x - end.x) + abs(start.y - end.y)

    # Calculate obstacle density
    obstacle_count = 0
    for row in grid:
        for cell in row:
            if cell.weight == float('inf') or cell.type.value in ['building', 'water']:
                obstacle_count += 1
    obstacle_density = obstacle_count / total_cells if total_cells > 0 else 0

    # Decision logic
    if is_emergency and has_dynamic_obstacles:
        selected = AlgorithmName.DSTAR
        reasoning = "Emergency situation with dynamic obstacles requires D* Lite for fast replanning"
        confidence = 0.95
        estimated_time = distance * 0.5
        estimated_nodes = total_cells * 0.3
    elif total_cells < 400 and obstacle_density < 0.3:
        selected = AlgorithmName.BFS
        reasoning = "Small simple grid with few obstacles - BFS is optimal and memory efficient"
        confidence = 0.9
        estimated_time = distance * 0.3
        estimated_nodes = total_cells * 0.4
    elif traffic_density > 0.6 and not is_emergency:
        selected = AlgorithmName.ACO
        reasoning = "High traffic density benefits from Ant Colony Optimization swarm intelligence"
        confidence = 0.85
        estimated_time = distance * 2
        estimated_nodes = total_cells * 0.8
    elif has_dynamic_obstacles and total_cells > 1000:
        selected = AlgorithmName.DSTAR
        reasoning = "Large dynamic environment - D* Lite efficiently handles changing costs"
        confidence = 0.9
        estimated_time = distance * 0.8
        estimated_nodes = total_cells * 0.4
    elif obstacle_density > 0.5 and distance > 20:
        selected = AlgorithmName.JPS
        reasoning = "High obstacle density with long distance - Jump Point Search prunes effectively"
        confidence = 0.88
        estimated_time = distance * 0.4
        estimated_nodes = total_cells * 0.25
    elif total_cells > 2000:
        selected = AlgorithmName.BIDIRECTIONAL_BFS
        reasoning = "Very large grid - Bidirectional search reduces explored area exponentially"
        confidence = 0.87
        estimated_time = distance * 0.3
        estimated_nodes = total_cells * 0.3
    elif traffic_density > 0.4:
        selected = AlgorithmName.DIJKSTRA
        reasoning = "Moderate traffic requires weighted pathfinding - Dijkstra is reliable"
        confidence = 0.92
        estimated_time = distance * 0.6
        estimated_nodes = total_cells * 0.5
    else:
        selected = AlgorithmName.ASTAR
        reasoning = "General purpose scenario - A* provides optimal balance of speed and accuracy"
        confidence = 0.95
        estimated_time = distance * 0.4
        estimated_nodes = total_cells * 0.35

    return HybridResponse(
        selected_algorithm=selected,
        reasoning=reasoning,
        confidence=confidence,
        estimated_time=estimated_time,
        estimated_nodes=estimated_nodes,
    )
