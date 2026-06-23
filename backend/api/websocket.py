import json
import logging
from typing import Dict, Set

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from core.config import get_settings

logger = logging.getLogger(__name__)

router = APIRouter()

settings = get_settings()

VALID_MESSAGE_TYPES = {
    "subscribe", "simulation_step", "agent_update",
    "environment_change", "ping",
}

MAX_MESSAGE_SIZE = 1_000_000  # 1 MB

# Store active connections
active_connections: Dict[str, Set[WebSocket]] = {}


class ConnectionManager:
    def __init__(self, max_connections: int = 100):
        self.active_connections: list[WebSocket] = []
        self.max_connections = max_connections

    async def connect(self, websocket: WebSocket) -> bool:
        if len(self.active_connections) >= self.max_connections:
            await websocket.close(code=1013, reason="Too many connections")
            return False
        await websocket.accept()
        self.active_connections.append(websocket)
        return True

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                disconnected.append(connection)
        for conn in disconnected:
            self.disconnect(conn)


manager = ConnectionManager(
    max_connections=settings.WS_MAX_CONNECTIONS,
)


@router.websocket("/ws/simulation")
async def simulation_websocket(websocket: WebSocket):
    connected = await manager.connect(websocket)
    if not connected:
        return
    try:
        while True:
            data = await websocket.receive_text()

            if len(data) > MAX_MESSAGE_SIZE:
                await websocket.send_json(
                    {"type": "error", "detail": "Message too large"}
                )
                continue

            try:
                message = json.loads(data)
            except json.JSONDecodeError:
                await websocket.send_json(
                    {"type": "error", "detail": "Invalid JSON"}
                )
                continue

            if not isinstance(message, dict):
                continue

            msg_type = message.get("type")
            if msg_type not in VALID_MESSAGE_TYPES:
                continue

            if msg_type == "subscribe":
                room = str(message.get("room", "default"))[:64]
                if room not in active_connections:
                    active_connections[room] = set()
                active_connections[room].add(websocket)
                await websocket.send_json({"type": "subscribed", "room": room})

            elif msg_type == "simulation_step":
                await manager.broadcast(json.dumps({
                    "type": "simulation_update",
                    "data": message.get("data"),
                }))

            elif msg_type == "agent_update":
                await manager.broadcast(json.dumps({
                    "type": "agent_moved",
                    "data": message.get("data"),
                }))

            elif msg_type == "environment_change":
                await manager.broadcast(json.dumps({
                    "type": "environment_updated",
                    "data": message.get("data"),
                }))

            elif msg_type == "ping":
                await websocket.send_json({"type": "pong"})

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        for room in active_connections.values():
            if websocket in room:
                room.discard(websocket)
    except Exception:
        logger.exception("WebSocket error")
        manager.disconnect(websocket)


async def broadcast_simulation_update(data: dict):
    await manager.broadcast(json.dumps({
        "type": "simulation_update",
        "data": data,
    }))
