from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn

from api.routes import router as api_router
from api.websocket import websocket_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 Smart Pathfinding Backend starting...")
    yield
    print("🛑 Smart Pathfinding Backend shutting down...")


app = FastAPI(
    title="Smart Pathfinding Visualizer API",
    description="Adaptive Navigation Intelligence System Backend",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")
app.include_router(websocket_router)


@app.get("/")
async def root():
    return {
        "message": "Smart Pathfinding Visualizer Backend",
        "status": "operational",
        "version": "1.0.0",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

