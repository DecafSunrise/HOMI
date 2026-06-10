from datetime import datetime

from pydantic import BaseModel


class PropertyBase(BaseModel):
    name: str
    address: str | None = None


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    name: str | None = None
    address: str | None = None


class PropertyRead(PropertyBase):
    id: int
    photo_url: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
