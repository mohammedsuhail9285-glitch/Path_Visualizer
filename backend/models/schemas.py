from pydantic import BaseModel, field_validator
from typing import List, Optional, Literal
from enum import Enum

MAX_GRID_ROWS = 200
MAX_GRID_COLS = 200


class CellType(str, Enum):
    ROAD = "road"
    BUILDING = "building"
    OBSTACLE = "obstacle"
    TRAFFIC_LIGHT = "traffic-light"
    FLYOVER = "flyover"
    TUNNEL = "tunnel"
    WATER = "water"
    PARK = "park"
    ACCIDENT = "accident"
    CONSTRUCTION = "construction"
    START = "start"
    END = "end"
    DISASTER = "disaster"
    CROWD = "crowd"


class WeatherType(str, Enum):
    CLEAR = "clear"
    RAIN = "rain"
    FOG = "fog"
    SNOW = "snow"
    STORM = "storm"


class AlgorithmName(str, Enum):
    BFS = "bfs"
    DFS = "dfs"
    DIJKSTRA = "dijkstra"
    ASTAR = "astar"
    BIDIRECTIONAL_BFS = "bidirectional-bfs"
    GREEDY = "greedy"
    BELLMAN_FORD = "bellman-ford"
    JPS = "jps"
    DSTAR = "dstar"
    THETA_STAR = "theta-star"
    ACO = "aco"
    GENETIC = "genetic"
    HYBRID = "hybrid"


class Position(BaseModel):
    x: int
    y: int


class Cell(BaseModel):
    x: int
    y: int
    type: CellType
    weight: float
    is_visited: bool = False
    is_path: bool = False
    is_explored: bool = False
    congestion: float = 0.0
    weather: WeatherType = WeatherType.CLEAR
    elevation: int = 0


class GridConfig(BaseModel):
    rows: int = 30
    cols: int = 40
    cell_size: int = 24


class PathfindingRequest(BaseModel):
    grid: List[List[Cell]]
    start: Position
    end: Position
    algorithm: AlgorithmName

    @field_validator("grid")
    @classmethod
    def validate_grid_size(cls, v: List[List[Cell]]) -> List[List[Cell]]:
        if len(v) > MAX_GRID_ROWS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_ROWS} rows")
        if v and len(v[0]) > MAX_GRID_COLS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_COLS} columns")
        if not v or not v[0]:
            raise ValueError("Grid must not be empty")
        return v


class PathfindingResponse(BaseModel):
    path: List[Position]
    explored_nodes: List[Position]
    time_ms: float
    nodes_explored: int
    path_length: int
    memory_used: int
    algorithm: AlgorithmName


class CompareRequest(BaseModel):
    grid: List[List[Cell]]
    start: Position
    end: Position

    @field_validator("grid")
    @classmethod
    def validate_grid_size(cls, v: List[List[Cell]]) -> List[List[Cell]]:
        if len(v) > MAX_GRID_ROWS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_ROWS} rows")
        if v and len(v[0]) > MAX_GRID_COLS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_COLS} columns")
        if not v or not v[0]:
            raise ValueError("Grid must not be empty")
        return v


class CompareResponse(BaseModel):
    results: List[PathfindingResponse]


class HybridRequest(BaseModel):
    grid: List[List[Cell]]
    start: Position
    end: Position
    traffic_density: float = 0.2
    has_dynamic_obstacles: bool = False
    is_emergency: bool = False

    @field_validator("grid")
    @classmethod
    def validate_grid_size(cls, v: List[List[Cell]]) -> List[List[Cell]]:
        if len(v) > MAX_GRID_ROWS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_ROWS} rows")
        if v and len(v[0]) > MAX_GRID_COLS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_COLS} columns")
        if not v or not v[0]:
            raise ValueError("Grid must not be empty")
        return v


class HybridResponse(BaseModel):
    selected_algorithm: AlgorithmName
    reasoning: str
    confidence: float
    estimated_time: float
    estimated_nodes: float


class TrafficPrediction(BaseModel):
    cell: Position
    predicted_congestion: float
    confidence: float
    time_horizon: int


class PredictRequest(BaseModel):
    grid: List[List[Cell]]

    @field_validator("grid")
    @classmethod
    def validate_grid_size(cls, v: List[List[Cell]]) -> List[List[Cell]]:
        if len(v) > MAX_GRID_ROWS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_ROWS} rows")
        if v and len(v[0]) > MAX_GRID_COLS:
            raise ValueError(f"Grid exceeds maximum of {MAX_GRID_COLS} columns")
        if not v or not v[0]:
            raise ValueError("Grid must not be empty")
        return v


class PredictResponse(BaseModel):
    predictions: List[TrafficPrediction]
