from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.slot import ApplianceSlot
from app.models.appliance import Appliance
from app.schemas.slot import SlotCreate, SlotRead, SlotUpdate
from app.schemas.appliance import ApplianceSummary

router = APIRouter(prefix="/api", tags=["slots"])


def _compute_age_years(purchase_date: date | None) -> float | None:
    if purchase_date is None:
        return None
    delta = date.today() - purchase_date
    return round(delta.days / 365.25, 1)


def _make_appliance_summary(a: Appliance, slot_category: str | None = None) -> ApplianceSummary:
    photo_url = None
    if a.photos:
        primary = next((ph for ph in a.photos if ph.is_primary), None)
        photo_url = (primary or sorted(a.photos, key=lambda x: x.uploaded_at or datetime.min, reverse=True)[0]).file_path
    return ApplianceSummary(
        id=a.id,
        brand=a.brand,
        model=a.model,
        category=slot_category or (a.slot.category if a.slot else None),
        status=a.status,
        installed_at=a.installed_at,
        purchase_date=a.purchase_date,
        age_years=_compute_age_years(a.purchase_date),
        photo_url=photo_url,
    )


def _slot_to_read(slot: ApplianceSlot) -> SlotRead:
    active = [a for a in slot.appliances if a.status == "active"]
    current = _make_appliance_summary(active[0], slot.category) if active else None
    return SlotRead(
        id=slot.id,
        property_id=slot.property_id,
        name=slot.name,
        category=slot.category,
        created_at=slot.created_at,
        appliance_count=len(slot.appliances),
        current_appliance=current,
    )


@router.get("/properties/{property_id}/slots", response_model=list[SlotRead])
async def list_slots(property_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ApplianceSlot)
        .where(ApplianceSlot.property_id == property_id)
        .options(selectinload(ApplianceSlot.appliances).selectinload(Appliance.photos))
        .order_by(ApplianceSlot.name)
    )
    return [_slot_to_read(s) for s in result.scalars().all()]


@router.post("/properties/{property_id}/slots", response_model=SlotRead, status_code=status.HTTP_201_CREATED)
async def create_slot(property_id: int, data: SlotCreate, db: AsyncSession = Depends(get_db)):
    slot = ApplianceSlot(property_id=property_id, **data.model_dump())
    db.add(slot)
    await db.commit()
    await db.refresh(slot)
    return SlotRead(
        id=slot.id, property_id=slot.property_id, name=slot.name,
        category=slot.category, created_at=slot.created_at,
        appliance_count=0, current_appliance=None,
    )


@router.get("/slots/{slot_id}", response_model=SlotRead)
async def get_slot(slot_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ApplianceSlot).where(ApplianceSlot.id == slot_id)
        .options(selectinload(ApplianceSlot.appliances).selectinload(Appliance.photos))
    )
    slot = result.scalar_one_or_none()
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
    return _slot_to_read(slot)


@router.put("/slots/{slot_id}", response_model=SlotRead)
async def update_slot(slot_id: int, data: SlotUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ApplianceSlot).where(ApplianceSlot.id == slot_id)
        .options(selectinload(ApplianceSlot.appliances).selectinload(Appliance.photos))
    )
    slot = result.scalar_one_or_none()
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(slot, key, val)
    await db.commit()
    result = await db.execute(
        select(ApplianceSlot).where(ApplianceSlot.id == slot_id)
        .options(selectinload(ApplianceSlot.appliances).selectinload(Appliance.photos))
    )
    return _slot_to_read(result.scalar_one())


@router.delete("/slots/{slot_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_slot(slot_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ApplianceSlot).where(ApplianceSlot.id == slot_id))
    slot = result.scalar_one_or_none()
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
    await db.delete(slot)
    await db.commit()
