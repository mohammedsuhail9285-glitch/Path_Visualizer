import logging

from fastapi import APIRouter, HTTPException
from typing import List

from models.schemas import (
    PathfindingRequest,
    PathfindingResponse,
    CompareRequest,
    CompareResponse,
    HybridRequest,
    HybridResponse,
    PredictRequest,
    PredictResponse,
    TrafficPrediction,
)
from algorithms.bfs import bfs
from algorithms.dfs import dfs
from algorithms.dijkstra import dijkstra
from algorithms.astar import astar
from algorithms.bidirectional_bfs import bidirectional_bfs
from algorithms.greedy import greedy_best_first
from algorithms.bellman_ford import bellman_ford
from algorithms.jps import jump_point_search
from algorithms.dstar import dstar_lite
from algorithms.theta_star import theta_star
from algorithms.aco import ant_colony_optimization
from algorithms.genetic import genetic_algorithm
from algorithms.hybrid_selector import select_hybrid_algorithm
from services.predictor import TrafficPredictor

logger = logging.getLogger(__name__)

router = APIRouter()

ALGORITHMS = {
    "bfs": bfs,
    "dfs": dfs,
    "dijkstra": dijkstra,
    "astar": astar,
    "bidirectional-bfs": bidirectional_bfs,
    "greedy": greedy_best_first,
    "bellman-ford": bellman_ford,
    "jps": jump_point_search,
    "dstar": dstar_lite,
    "theta-star": theta_star,
    "aco": ant_colony_optimization,
    "genetic": genetic_algorithm,
}


@router.post("/pathfind", response_model=PathfindingResponse)
async def pathfind(request: PathfindingRequest):
    algo_name = request.algorithm.value
    if algo_name not in ALGORITHMS:
        raise HTTPException(
            status_code=400, detail=f"Unknown algorithm: {algo_name}")

    try:
        result = ALGORITHMS[algo_name](
            request.grid, request.start, request.end)
        return result
    except Exception as e:
        logger.exception("Pathfinding algorithm %s failed", algo_name)
        raise HTTPException(
            status_code=500,
            detail="Internal error while running pathfinding algorithm",
        )


@router.post("/compare", response_model=CompareResponse)
async def compare(request: CompareRequest):
    results = []
    for name, algo in ALGORITHMS.items():
        try:
            result = algo(request.grid, request.start, request.end)
            results.append(result)
        except Exception:
            logger.exception("Algorithm %s failed during comparison", name)

    return CompareResponse(results=results)


@router.post("/hybrid", response_model=HybridResponse)
async def hybrid_select(request: HybridRequest):
    decision = select_hybrid_algorithm(
        request.grid,
        request.start,
        request.end,
        request.traffic_density,
        request.has_dynamic_obstacles,
        request.is_emergency,
    )
    return decision


@router.post("/predict", response_model=PredictResponse)
async def predict_traffic(request: PredictRequest):
    predictor = TrafficPredictor()
    predictions = predictor.predict(request.grid)
    return PredictResponse(predictions=predictions)
