from datetime import date, datetime

from pydantic import BaseModel


class MaintenanceTaskBase(BaseModel):
    description: str
    interval_days: int | None = None
    last_completed_at: date | None = None
    next_due_at: date | None = None
    notes: str | None = None


class MaintenanceTaskCreate(MaintenanceTaskBase):
    pass


class MaintenanceTaskUpdate(BaseModel):
    description: str | None = None
    interval_days: int | None = None
    last_completed_at: date | None = None
    next_due_at: date | None = None
    notes: str | None = None


class MaintenanceTaskRead(MaintenanceTaskBase):
    id: int
    appliance_id: int
    created_at: datetime
    updated_at: datetime
    overdue: bool = False

    model_config = {"from_attributes": True}
