from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.defaults import CATEGORY_LIFESPANS
from app.models.appliance import Appliance
from app.models.slot import ApplianceSlot
from app.schemas.appliance import ApplianceCreate, ApplianceRead, ApplianceUpdate

router = APIRouter(prefix="/api", tags=["appliances"])


def _compute_age(purchase_date: date | None) -> float | None:
    if purchase_date is None:
        return None
    delta = date.today() - purchase_date
    return round(delta.days / 365.25, 1)


def _compute_life_remaining(purchase_date: date | None, lifespan: float | None) -> tuple:
    age = _compute_age(purchase_date)
    if age is None or lifespan is None or lifespan <= 0:
        return None, None
    remaining = round(lifespan - age, 1)
    pct = max(0, round((remaining / lifespan) * 100, 1))
    return remaining, pct


def _appliance_to_read(a: Appliance) -> ApplianceRead:
    age = _compute_age(a.purchase_date)
    remaining, pct = _compute_life_remaining(a.purchase_date, a.expected_lifespan_years)
    category = a.slot.category if a.slot else None
    return ApplianceRead(
        id=a.id, slot_id=a.slot_id, brand=a.brand, model=a.model,
        serial_number=a.serial_number, category=category,
        purchase_date=a.purchase_date, purchase_price=a.purchase_price,
        expected_lifespan_years=a.expected_lifespan_years, notes=a.notes,
        installed_at=a.installed_at, status=a.status, removed_at=a.removed_at,
        created_at=a.created_at, updated_at=a.updated_at,
        age_years=age, life_remaining_years=remaining, life_remaining_pct=pct,
    )


@router.get("/defaults/lifespans")
async def get_lifespan_defaults():
    return CATEGORY_LIFESPANS


@router.get("/slots/{slot_id}/appliances", response_model=list[ApplianceRead])
async def list_appliances(slot_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Appliance).where(Appliance.slot_id == slot_id)
        .options(selectinload(Appliance.slot))
        .order_by(Appliance.installed_at.desc().nullslast())
    )
    return [_appliance_to_read(a) for a in result.scalars().all()]


@router.post("/slots/{slot_id}/appliances", response_model=ApplianceRead, status_code=status.HTTP_201_CREATED)
async def create_appliance(slot_id: int, data: ApplianceCreate, db: AsyncSession = Depends(get_db)):
    slot_result = await db.execute(
        select(ApplianceSlot).where(ApplianceSlot.id == slot_id)
        .options(selectinload(ApplianceSlot.appliances))
    )
    slot = slot_result.scalar_one_or_none()
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")

    # archive current active appliance
    for a in slot.appliances:
        if a.status == "active":
            a.status = "removed"
            a.removed_at = datetime.now(timezone.utc)

    payload = data.model_dump()
    if slot.category and not payload.get("expected_lifespan_years"):
        payload["expected_lifespan_years"] = CATEGORY_LIFESPANS.get(slot.category)
    if payload.get("purchase_date") and not payload.get("installed_at"):
        payload["installed_at"] = datetime.combine(payload["purchase_date"], datetime.min.time())
    elif not payload.get("installed_at"):
        payload["installed_at"] = datetime.now(timezone.utc)

    appliance = Appliance(slot_id=slot_id, status="active", **payload)
    db.add(appliance)
    await db.commit()
    await db.refresh(appliance)
    return _appliance_to_read(appliance)


@router.get("/appliances/{appliance_id}", response_model=ApplianceRead)
async def get_appliance(appliance_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Appliance).where(Appliance.id == appliance_id)
        .options(selectinload(Appliance.slot))
    )
    a = result.scalar_one_or_none()
    if not a:
        raise HTTPException(status_code=404, detail="Appliance not found")
    return _appliance_to_read(a)


@router.put("/appliances/{appliance_id}", response_model=ApplianceRead)
async def update_appliance(appliance_id: int, data: ApplianceUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Appliance).where(Appliance.id == appliance_id)
        .options(selectinload(Appliance.slot))
    )
    a = result.scalar_one_or_none()
    if not a:
        raise HTTPException(status_code=404, detail="Appliance not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(a, key, val)
    await db.commit()
    await db.refresh(a)
    return _appliance_to_read(a)


@router.delete("/appliances/{appliance_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_appliance(appliance_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Appliance).where(Appliance.id == appliance_id))
    a = result.scalar_one_or_none()
    if not a:
        raise HTTPException(status_code=404, detail="Appliance not found")
    await db.delete(a)
    await db.commit()
