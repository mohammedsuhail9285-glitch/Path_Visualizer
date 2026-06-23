from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    APP_NAME: str = "Smart Pathfinding Visualizer API"
    DEBUG: bool = False
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://localhost:3000"]
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    MAX_GRID_ROWS: int = 200
    MAX_GRID_COLS: int = 200
    WS_MAX_CONNECTIONS: int = 100

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
