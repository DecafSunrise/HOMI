import os

from pydantic_settings import BaseSettings

_BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
_PROJECT_DIR = os.path.dirname(_BACKEND_DIR)
_DATA_DIR = "/app/data"  # matches Docker named volume mount


class Settings(BaseSettings):
    database_url: str = f"sqlite+aiosqlite:///{os.path.join(_DATA_DIR, 'homi.db').replace(os.sep, '/')}"
    photos_dir: str = os.path.join(_DATA_DIR, "photos")
    documents_dir: str = os.path.join(_DATA_DIR, "documents")
    app_name: str = "HOMI - Home Maintenance Intelligence"

    model_config = {"env_file": ".env"}


settings = Settings()
