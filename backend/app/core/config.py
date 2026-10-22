from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BASE_DIR.parent
REPORTS_DIR = BASE_DIR / "reports"
REPORTS_DIR.mkdir(exist_ok=True)

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "Smart Vehicle Emission Inspection Kit (SEIK)"
    APP_ENV: str = "development"
    DATABASE_URL: str = "sqlite:///./seik.db"
    DEMO_MODE: bool = False
    BACKEND_URL: str = "http://localhost:8000"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"
    REPORT_VERSION: str = "SEIK Report v1.0"
    SAMPLE_COUNT: int = 20
    EMISSION_MODEL_VERSION: str = "prototype-v1"
    SENSOR_WARMUP_SECONDS: int = 60
    SAMPLE_INTERVAL_MS: int = 1000

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip().rstrip("/")
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]

settings = Settings()
