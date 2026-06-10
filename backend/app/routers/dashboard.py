from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.property import Property
from app.models.slot import ApplianceSlot
from app.models.appliance import Appliance
from app.models.maintenance import MaintenanceTask
from app.schemas.appliance import ApplianceSummary

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/summary")
async def dashboard_summary(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Property)
        .options(
            selectinload(Property.photos),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.maintenance_tasks),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.photos),
        )
    )
    properties = result.scalars().all()

    slots_data = []
    tasks_data = []
    removed_data = []
    property_count = len(properties)
    slot_count = 0
    appliance_count = 0

    for prop in properties:
        for slot in prop.slots:
            slot_count += 1
            active = [a for a in slot.appliances if a.status == "active"]
            current = active[0] if active else None

            primary_photo = None
            if current and current.photos:
                primary = next((ph for ph in current.photos if ph.is_primary), None)
                primary_photo = (primary or current.photos[0]).file_path

            slots_data.append({
                "id": slot.id,
                "name": slot.name,
                "category": slot.category,
                "property_id": prop.id,
                "property_name": prop.name,
                "current_appliance": ApplianceSummary(
                    id=current.id,
                    brand=current.brand,
                    model=current.model,
                    category=slot.category,
                    status=current.status,
                    installed_at=current.installed_at,
                    purchase_date=current.purchase_date,
                    age_years=_compute_age_years(current.purchase_date),
                    photo_url=primary_photo,
                ) if current else None,
            })

            for a in slot.appliances:
                if a.status == "active" or a.status == "removed":
                    appliance_count += 1

                if a.status == "removed":
                    removed_data.append({
                        "id": a.id,
                        "slot_id": a.slot_id,
                        "brand": a.brand,
                        "model": a.model,
                        "category": slot.category,
                        "status": a.status,
                        "age_years": _compute_age_years(a.purchase_date),
                        "removed_at": a.removed_at.isoformat() if a.removed_at else None,
                        "property_name": prop.name,
                        "slot_name": slot.name,
                    })

                for t in a.maintenance_tasks:
                    tasks_data.append({
                        "id": t.id,
                        "appliance_id": t.appliance_id,
                        "description": t.description,
                        "interval_days": t.interval_days,
                        "last_completed_at": t.last_completed_at.isoformat() if t.last_completed_at else None,
                        "next_due_at": t.next_due_at.isoformat() if t.next_due_at else None,
                        "notes": t.notes,
                        "created_at": t.created_at.isoformat() if t.created_at else None,
                        "updated_at": t.updated_at.isoformat() if t.updated_at else None,
                        "overdue": t.next_due_at is not None and t.next_due_at < date.today(),
                        "property_name": prop.name,
                        "slot_name": slot.name,
                        "appliance_brand": a.brand,
                        "appliance_model": a.model,
                    })

    return {
        "property_count": property_count,
        "slot_count": slot_count,
        "appliance_count": appliance_count,
        "properties": [
            {
                "id": p.id,
                "name": p.name,
                "address": p.address,
                "photo_url": _property_photo_url(p.photos),
            }
            for p in properties
        ],
        "slots": slots_data,
        "tasks": tasks_data,
        "removed_appliances": removed_data,
    }


def _property_photo_url(photos: list) -> str | None:
    if not photos:
        return None
    primary = next((ph for ph in photos if ph.is_primary), None)
    return (primary or photos[0]).file_path


def _compute_age_years(purchase_date: date | None) -> float | None:
    if purchase_date is None:
        return None
    delta = date.today() - purchase_date
    return round(delta.days / 365.25, 1)
