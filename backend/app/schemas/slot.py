from datetime import datetime

from pydantic import BaseModel

from app.schemas.appliance import ApplianceSummary


class SlotBase(BaseModel):
    name: str
    category: str | None = None


class SlotCreate(SlotBase):
    pass


class SlotUpdate(BaseModel):
    name: str | None = None
    category: str | None = None


class SlotRead(SlotBase):
    id: int
    property_id: int
    created_at: datetime
    appliance_count: int = 0
    current_appliance: ApplianceSummary | None = None

    model_config = {"from_attributes": True}
