from datetime import datetime

from pydantic import BaseModel


class AppliancePhotoRead(BaseModel):
    id: int
    appliance_id: int
    file_path: str
    caption: str | None = None
    is_primary: bool = False
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class PropertyPhotoRead(BaseModel):
    id: int
    property_id: int
    file_path: str
    caption: str | None = None
    is_primary: bool = False
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class PhotoUpdate(BaseModel):
    caption: str | None = None
    is_primary: bool | None = None
