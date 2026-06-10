from datetime import date

from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db, engine, Base
from app.models.property import Property
from app.models.slot import ApplianceSlot
from app.models.appliance import Appliance
from app.models.maintenance import MaintenanceTask
from app.models.photo import AppliancePhoto, PropertyPhoto
from app.models.repair import Repair
from app.models.document import ApplianceDocument
from app.services.pdf_export import generate_pdf

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("/export")
async def export_all(db: AsyncSession = Depends(get_db)):
    data = {}

    result = await db.execute(select(Property))
    data["properties"] = [
        {
            "id": p.id,
            "name": p.name,
            "address": p.address,
            "created_at": p.created_at.isoformat() if p.created_at else None,
            "updated_at": p.updated_at.isoformat() if p.updated_at else None,
        }
        for p in result.scalars().all()
    ]

    result = await db.execute(
        select(ApplianceSlot).options(selectinload(ApplianceSlot.appliances))
    )
    data["slots"] = []
    data["appliances"] = []
    for s in result.scalars().all():
        data["slots"].append(
            {
                "id": s.id,
                "property_id": s.property_id,
                "name": s.name,
                "category": s.category,
                "created_at": s.created_at.isoformat() if s.created_at else None,
            }
        )
        for a in s.appliances:
            data["appliances"].append(
                {
                    "id": a.id,
                    "slot_id": a.slot_id,
                    "brand": a.brand,
                    "model": a.model,
                    "serial_number": a.serial_number,
                    "purchase_date": a.purchase_date.isoformat() if a.purchase_date else None,
                    "purchase_price": a.purchase_price,
                    "expected_lifespan_years": a.expected_lifespan_years,
                    "status": a.status,
                    "notes": a.notes,
                    "installed_at": a.installed_at.isoformat() if a.installed_at else None,
                    "removed_at": a.removed_at.isoformat() if a.removed_at else None,
                    "created_at": a.created_at.isoformat() if a.created_at else None,
                    "updated_at": a.updated_at.isoformat() if a.updated_at else None,
                }
            )

    result = await db.execute(select(MaintenanceTask))
    data["maintenance_tasks"] = [
        {
            "id": t.id,
            "appliance_id": t.appliance_id,
            "description": t.description,
            "interval_days": t.interval_days,
            "last_completed_at": t.last_completed_at.isoformat() if t.last_completed_at else None,
            "next_due_at": t.next_due_at.isoformat() if t.next_due_at else None,
            "notes": t.notes,
            "created_at": t.created_at.isoformat() if t.created_at else None,
            "updated_at": t.updated_at.isoformat() if t.updated_at else None,
        }
        for t in result.scalars().all()
    ]

    result = await db.execute(select(AppliancePhoto))
    data["appliance_photos"] = [
        {
            "id": ph.id,
            "appliance_id": ph.appliance_id,
            "file_path": ph.file_path,
            "caption": ph.caption,
            "is_primary": ph.is_primary,
            "uploaded_at": ph.uploaded_at.isoformat() if ph.uploaded_at else None,
        }
        for ph in result.scalars().all()
    ]

    result = await db.execute(select(ApplianceDocument))
    data["appliance_documents"] = [
        {
            "id": d.id,
            "appliance_id": d.appliance_id,
            "file_path": d.file_path,
            "title": d.title,
            "doc_type": d.doc_type,
            "uploaded_at": d.uploaded_at.isoformat() if d.uploaded_at else None,
        }
        for d in result.scalars().all()
    ]

    result = await db.execute(select(PropertyPhoto))
    data["property_photos"] = [
        {
            "id": ph.id,
            "property_id": ph.property_id,
            "file_path": ph.file_path,
            "caption": ph.caption,
            "is_primary": ph.is_primary,
            "uploaded_at": ph.uploaded_at.isoformat() if ph.uploaded_at else None,
        }
        for ph in result.scalars().all()
    ]

    result = await db.execute(select(Repair))
    data["repairs"] = [
        {
            "id": r.id,
            "appliance_id": r.appliance_id,
            "repair_date": r.repair_date.isoformat() if r.repair_date else None,
            "description": r.description,
            "cost": r.cost,
            "vendor": r.vendor,
            "notes": r.notes,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "updated_at": r.updated_at.isoformat() if r.updated_at else None,
        }
        for r in result.scalars().all()
    ]

    return data


@router.post("/clear")
async def clear_database(db: AsyncSession = Depends(get_db)):
    for table in reversed(Base.metadata.sorted_tables):
        await db.execute(text(f"DELETE FROM {table.name}"))
    await db.commit()
    return {"status": "ok"}


@router.get("/export-pdf")
async def export_pdf(extended: bool = False, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Property)
        .options(
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.maintenance_tasks),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.repairs),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.photos),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.documents),
            selectinload(Property.photos),
        )
    )
    properties = result.scalars().all()
    pdf_bytes = generate_pdf(properties, extended=extended)

    safe_name = properties[0].name.replace(" ", "_") if properties else "Properties"
    safe_name = "".join(c for c in safe_name if c.isalnum() or c in "_-")
    filename = f"{safe_name}-{date.today().isoformat()}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
