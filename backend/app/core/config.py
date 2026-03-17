from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./quickgrab.db"
    LANCEDB_URI: str = "./lancedb_data"
    LMSTUDIO_BASE_URL: str = "http://localhost:1234/v1"
    LMSTUDIO_MODEL: str = "qwen2.5-coder:7b"
    PROJECT_NAME: str = "QuickGrab API"

    class Config:
        env_file = ".env"

settings = Settings()
