from datetime import datetime

from pydantic import BaseModel


class PhotoBase(BaseModel):
    caption: str | None = None
    is_primary: bool = False


class PhotoCreate(PhotoBase):
    file_path: str


class PhotoUpdate(BaseModel):
    caption: str | None = None
    is_primary: bool | None = None


class PhotoRead(PhotoBase):
    id: int
    appliance_id: int
    file_path: str
    uploaded_at: datetime

    model_config = {"from_attributes": True}
