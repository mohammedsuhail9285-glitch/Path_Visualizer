from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import json
import asyncio
import logging
from typing import Dict, Set

logger = logging.getLogger(__name__)

router = APIRouter()

# Store active connections
active_connections: Dict[str, Set[WebSocket]] = {}


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        disconnected: list[WebSocket] = []
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except WebSocketDisconnect:
                disconnected.append(connection)
            except Exception as e:
                logger.warning("Failed to send message to client: %s", e)
                disconnected.append(connection)
        for conn in disconnected:
            self.disconnect(conn)


manager = ConnectionManager()


@router.websocket("/ws/simulation")
async def simulation_websocket(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
            except json.JSONDecodeError as e:
                logger.warning("Received invalid JSON from client: %s", e)
                await websocket.send_json({"type": "error", "detail": "Invalid JSON"})
                continue

            if message.get("type") == "subscribe":
                room = message.get("room", "default")
                if room not in active_connections:
                    active_connections[room] = set()
                active_connections[room].add(websocket)
                await websocket.send_json({"type": "subscribed", "room": room})

            elif message.get("type") == "simulation_step":
                # Broadcast simulation step to all connected clients
                await manager.broadcast(json.dumps({
                    "type": "simulation_update",
                    "data": message.get("data"),
                }))

            elif message.get("type") == "agent_update":
                await manager.broadcast(json.dumps({
                    "type": "agent_moved",
                    "data": message.get("data"),
                }))

            elif message.get("type") == "environment_change":
                await manager.broadcast(json.dumps({
                    "type": "environment_updated",
                    "data": message.get("data"),
                }))

            elif message.get("type") == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        for room in active_connections.values():
            if websocket in room:
                room.discard(websocket)
    except Exception as e:
        logger.error("WebSocket error: %s", e, exc_info=True)
        manager.disconnect(websocket)
        for room in active_connections.values():
            if websocket in room:
                room.discard(websocket)


async def broadcast_simulation_update(data: dict):
    await manager.broadcast(json.dumps({
        "type": "simulation_update",
        "data": data,
    }))
