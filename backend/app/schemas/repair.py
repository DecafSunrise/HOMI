from datetime import date, datetime

from pydantic import BaseModel


class RepairBase(BaseModel):
    repair_date: date
    description: str
    cost: float | None = None
    vendor: str | None = None
    notes: str | None = None


class RepairCreate(RepairBase):
    pass


class RepairUpdate(BaseModel):
    repair_date: date | None = None
    description: str | None = None
    cost: float | None = None
    vendor: str | None = None
    notes: str | None = None


class RepairRead(RepairBase):
    id: int
    appliance_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
