import os

from pydantic_settings import BaseSettings

_BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
_PROJECT_DIR = os.path.dirname(_BACKEND_DIR)


class Settings(BaseSettings):
    database_url: str = f"sqlite+aiosqlite:///{os.path.join(_PROJECT_DIR, 'data', 'homi.db').replace(os.sep, '/')}"
    photos_dir: str = os.path.join(_PROJECT_DIR, "data", "photos")
    app_name: str = "HOMI - Home Maintenance Intelligence"

    model_config = {"env_file": ".env"}


settings = Settings()
