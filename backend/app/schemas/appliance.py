from datetime import date, datetime

from pydantic import BaseModel


class ApplianceBase(BaseModel):
    brand: str | None = None
    model: str | None = None
    serial_number: str | None = None
    purchase_date: date | None = None
    purchase_price: float | None = None
    expected_lifespan_years: float | None = None
    notes: str | None = None
    installed_at: datetime | None = None


class ApplianceCreate(ApplianceBase):
    pass


class ApplianceUpdate(BaseModel):
    brand: str | None = None
    model: str | None = None
    serial_number: str | None = None
    purchase_date: date | None = None
    purchase_price: float | None = None
    expected_lifespan_years: float | None = None
    notes: str | None = None
    installed_at: datetime | None = None
    removed_at: datetime | None = None
    status: str | None = None


class ApplianceSummary(BaseModel):
    id: int
    brand: str | None
    model: str | None
    category: str | None = None
    status: str
    installed_at: datetime | None
    purchase_date: date | None
    age_years: float | None = None
    photo_url: str | None = None

    model_config = {"from_attributes": True}


class ApplianceRead(ApplianceBase):
    id: int
    slot_id: int
    category: str | None = None
    status: str
    removed_at: datetime | None
    created_at: datetime
    updated_at: datetime
    age_years: float | None = None
    life_remaining_years: float | None = None
    life_remaining_pct: float | None = None

    model_config = {"from_attributes": True}
